import { useCallback, useEffect, useRef, useState, useMemo } from "react";
import { EditorView, basicSetup } from "codemirror";
import { EditorState, type Extension } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import { defaultKeymap, indentWithTab } from "@codemirror/commands";
import { linter, lintGutter, type Diagnostic } from "@codemirror/lint";
import { AbapTranspilerService, type Version as VersionType, Version, type Issue } from "../lib/abap-service";
import { abapSyntax } from "../lib/abap-language";

// ---------- types ----------

export interface CourseFile {
  name: string;
  content: string;
  readOnly?: boolean;
}

interface Props {
  initialFiles?: CourseFile[];
  entryFile?: string;
  version?: VersionType;
  showHtmlPreview?: boolean;
}

type OutputTab = "output" | "diagnostics" | "preview";

// ---------- editor theme ----------

const editorTheme = EditorView.theme({
  "&": {
    fontSize: "13px",
    fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', monospace",
    backgroundColor: "var(--cm-editor-bg)",
    height: "100%",
  },
  ".cm-scroller": { overflow: "auto", height: "100%" },
  ".cm-content": { padding: "8px 0", minHeight: "100%" },
  ".cm-line": { padding: "0 12px 0 4px" },
  ".cm-focused": { outline: "none" },
  ".cm-gutters": {
    backgroundColor: "var(--cm-gutter-bg)",
    borderRight: "1px solid var(--line)",
    color: "var(--cm-gutter-fg)",
    minWidth: "3em",
  },
  ".cm-gutterElement": { padding: "0 8px 0 4px" },
  ".cm-activeLineGutter": { backgroundColor: "var(--cm-active-line)" },
  ".cm-activeLine": { backgroundColor: "var(--cm-active-line)" },
  ".cm-selectionBackground": { backgroundColor: "var(--cm-selection)" },
  "&.cm-focused .cm-selectionBackground": { backgroundColor: "var(--cm-selection)" },
  ".cm-tooltip": {
    backgroundColor: "var(--foam)",
    border: "1px solid var(--line)",
    borderRadius: "8px",
    padding: "6px 10px",
    fontSize: "12px",
    color: "var(--sea-ink)",
    maxWidth: "400px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
  },
  ".cm-tooltip.cm-tooltip-autocomplete ul li[aria-selected]": {
    backgroundColor: "rgba(79,184,178,0.18)",
    color: "var(--sea-ink)",
  },
});

// ---------- helpers ----------

function issueToDiagnostic(view: EditorView, issue: Issue): Diagnostic | null {
  const start = issue.getStart();
  const end = issue.getEnd?.();
  // abaplint uses 1-based row and col ("first position is (1,1)")
  const row = start.getRow();
  const col = start.getCol();

  const doc = view.state.doc;
  if (row > doc.lines) return null;

  const line = doc.line(row);           // CM6 doc.line() is also 1-based
  const from = Math.min(line.from + col - 1, line.to);

  let to: number;
  if (end) {
    const endRow = end.getRow();
    const endCol = end.getCol();
    if (endRow <= doc.lines) {
      const endLine = doc.line(endRow);
      to = Math.min(endLine.from + endCol - 1, endLine.to);
    } else {
      to = Math.min(from + 1, line.to);
    }
  } else {
    const rest = doc.sliceString(from, line.to);
    const m = rest.match(/^\S+/);
    to = m ? from + m[0].length : Math.min(from + 1, line.to);
  }

  if (to <= from) to = Math.min(from + 1, line.to);

  return {
    from,
    to,
    severity: "error",
    message: issue.getMessage(),
    source: issue.getKey(),
  };
}

function fileLanguage(name: string): "abap" | "html" | "json" | "text" {
  if (name.endsWith(".abap")) return "abap";
  if (name.endsWith(".html") || name.endsWith(".htm")) return "html";
  if (name.endsWith(".json")) return "json";
  return "text";
}

const DEFAULT_FILE: CourseFile = {
  name: "zmain.prog.abap",
  content: AbapTranspilerService.defaultCode(Version.v757),
};

// ---------- component ----------

export default function CourseEditor({
  initialFiles,
  entryFile,
  version = Version.v757,
  showHtmlPreview = true,
}: Props) {
  const files = useMemo(
    () => (initialFiles && initialFiles.length > 0 ? initialFiles : [DEFAULT_FILE]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [fileList, setFileList] = useState<CourseFile[]>(files);
  const [activeFile, setActiveFile] = useState<string>(
    entryFile ?? files[0]?.name ?? DEFAULT_FILE.name,
  );
  const [outputTab, setOutputTab] = useState<OutputTab>("output");
  const [outputLines, setOutputLines] = useState<string[]>([]);
  const [htmlContent, setHtmlContent] = useState<string>("");
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [wrapped, setWrapped] = useState(false);
  const [allDiagnostics, setAllDiagnostics] = useState<Issue[]>([]);
  const [syntaxVersion, setSyntaxVersion] = useState<VersionType>(version);

  const editorContainerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const serviceRef = useRef<AbapTranspilerService | null>(null);
  const activeFileRef = useRef<string>(activeFile);
  // per-file live content, keyed by filename
  const fileContentRef = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    activeFileRef.current = activeFile;
  }, [activeFile]);

  // Extension list built once; linter closure reads stable refs
  const extensions = useMemo<Extension[]>(() => {
    return [
      basicSetup,
      keymap.of([indentWithTab, ...defaultKeymap]),
      abapSyntax,
      editorTheme,
      linter(
        (view) => {
          if (!serviceRef.current) return [];
          const currentFile = activeFileRef.current;
          if (fileLanguage(currentFile) !== "abap") return [];

          const code = view.state.doc.toString();
          serviceRef.current.addOrUpdateFile(currentFile, code);
          const issues = serviceRef.current.checkErrors();
          setAllDiagnostics(issues);

          return issues
            .filter((i) => i.getFilename() === "file:///" + currentFile)
            .map((i) => issueToDiagnostic(view, i))
            .filter((d): d is Diagnostic => d !== null);
        },
        { delay: 700 },
      ),
      lintGutter(),
      EditorView.updateListener.of((update) => {
        if (!update.docChanged) return;
        const code = update.state.doc.toString();
        fileContentRef.current.set(activeFileRef.current, code);
        serviceRef.current?.addOrUpdateFile(activeFileRef.current, code);
      }),
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mount the editor once
  useEffect(() => {
    if (!editorContainerRef.current || viewRef.current) return;

    serviceRef.current = new AbapTranspilerService(syntaxVersion);

    for (const f of fileList) {
      serviceRef.current.addOrUpdateFile(f.name, f.content);
      fileContentRef.current.set(f.name, f.content);
    }

    const active = fileList.find((f) => f.name === activeFile) ?? fileList[0];

    viewRef.current = new EditorView({
      state: EditorState.create({ doc: active?.content ?? "", extensions }),
      parent: editorContainerRef.current,
    });

    return () => {
      viewRef.current?.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch to a different file tab by swapping the document in-place
  const switchFile = useCallback(
    (name: string) => {
      if (!viewRef.current) return;

      const currentContent = viewRef.current.state.doc.toString();
      fileContentRef.current.set(activeFileRef.current, currentContent);
      serviceRef.current?.addOrUpdateFile(activeFileRef.current, currentContent);

      activeFileRef.current = name;
      setActiveFile(name);

      const saved =
        fileContentRef.current.get(name) ??
        fileList.find((f) => f.name === name)?.content ??
        "";

      viewRef.current.dispatch({
        changes: { from: 0, to: viewRef.current.state.doc.length, insert: saved },
        selection: { anchor: 0 },
        scrollIntoView: true,
      });
    },
    [fileList],
  );

  function handleAddFile() {
    const raw = window.prompt("New file name (e.g. zclass.clas.abap):", "zhelper.prog.abap");
    if (!raw) return;
    const name = raw.trim();
    if (!name || fileList.some((f) => f.name === name)) return;

    const content =
      fileLanguage(name) === "abap"
        ? `*& ${name}\nREPORT ${name.replace(/\..*/, "").toUpperCase()}.\n`
        : "";

    setFileList((prev) => [...prev, { name, content }]);
    fileContentRef.current.set(name, content);
    serviceRef.current?.addOrUpdateFile(name, content);
    switchFile(name);
  }

  function handleCloseFile(name: string) {
    if (fileList.length <= 1) return;
    const newList = fileList.filter((f) => f.name !== name);
    setFileList(newList);
    fileContentRef.current.delete(name);
    if (activeFile === name) {
      const next = newList[0]?.name ?? "";
      if (next) switchFile(next);
    }
  }

  function jumpToIssue(issue: Issue) {
    const filename = issue.getFilename().replace("file:///", "");
    const row = issue.getStart().getRow();
    const col = issue.getStart().getCol();

    const moveCursor = () => {
      if (!viewRef.current) return;
      const doc = viewRef.current.state.doc;
      if (row > doc.lines) return;
      const line = doc.line(row);
      const pos = Math.min(line.from + col - 1, line.to);
      viewRef.current.dispatch({
        selection: { anchor: pos },
        scrollIntoView: true,
      });
      viewRef.current.focus();
    };

    if (filename !== activeFileRef.current) {
      switchFile(filename);
      // switchFile replaces the doc synchronously via dispatch;
      // use rAF so the new DOM layout is flushed before scrolling
      requestAnimationFrame(moveCursor);
    } else {
      moveCursor();
    }
  }

  function handleVersionChange(v: VersionType) {
    setSyntaxVersion(v);
    const rawConfig = (serviceRef.current?.getConfig() as any)?.get?.();
    if (!rawConfig) return;
    const conf = JSON.parse(JSON.stringify(rawConfig));
    conf.syntax.version = v;
    serviceRef.current?.updateConfig(JSON.stringify(conf, undefined, 2));
  }

  const run = useCallback(async () => {
    if (!viewRef.current || !serviceRef.current) return;
    setRunning(true);
    setRunError(null);
    setOutputLines([]);
    setHtmlContent("");

    const currentContent = viewRef.current.state.doc.toString();
    fileContentRef.current.set(activeFileRef.current, currentContent);
    serviceRef.current.addOrUpdateFile(activeFileRef.current, currentContent);

    try {
      // Prefer the active file when it contains a REPORT or PROGRAM statement
      const activeContent = fileContentRef.current.get(activeFileRef.current) ?? "";
      const activeIsExecutable = /^\s*(REPORT|PROGRAM)\s/im.test(activeContent);
      const entry = activeIsExecutable
        ? activeFileRef.current
        : (entryFile ?? fileList[0]?.name);
      const result = await serviceRef.current.runFiles(entry);
      setWrapped(result.wrapped);

      const out = result.outputLines.length ? result.outputLines : ["(no output)"];
      setOutputLines(out);

      // Auto-route to HTML preview when output looks like markup
      const raw = result.output.trim();
      if (showHtmlPreview && raw.startsWith("<")) {
        setHtmlContent(raw);
        setOutputTab("preview");
      } else {
        setOutputTab("output");
      }
    } catch (e: unknown) {
      setRunError(e instanceof Error ? e.message : String(e));
      setOutputTab("output");
    } finally {
      setRunning(false);
    }
  }, [entryFile, fileList, showHtmlPreview]);

  const errorCount = allDiagnostics.length;

  const previewSrcDoc = htmlContent
    ? `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:sans-serif;padding:1.5em;line-height:1.6;color:#173a40}pre{background:#f3faf5;padding:1em;border-radius:8px;overflow:auto}table{border-collapse:collapse;width:100%}th,td{border:1px solid #cdd;padding:6px 12px;text-align:left}</style></head><body>${htmlContent}</body></html>`
    : `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="display:flex;align-items:center;justify-content:center;height:100vh;margin:0;font-family:sans-serif;color:#7a9498;font-size:13px">Run your code to see HTML output</body></html>`;

  return (
    <div
      className="flex flex-col overflow-hidden border-t border-[var(--line)] bg-[var(--cm-editor-bg)]"
      style={{ height: "620px" }}
    >
      {/* ── File tab bar ── */}
      <div className="flex shrink-0 items-center overflow-x-auto border-b border-[var(--line)] bg-[var(--foam)] [scrollbar-width:none]">
        <div className="flex items-stretch">
          {fileList.map((f) => {
            const isActive = f.name === activeFile;
            const hasDiags = allDiagnostics.some(
              (d) => d.getFilename() === "file:///" + f.name,
            );
            return (
              <div
                key={f.name}
                className={`group flex shrink-0 cursor-pointer select-none items-center gap-1.5 border-r border-[var(--line)] px-3 py-2 text-xs font-medium transition ${
                  isActive
                    ? "z-10 -mb-px border-b border-b-[var(--cm-editor-bg)] bg-[var(--cm-editor-bg)] text-[var(--sea-ink)]"
                    : "text-[var(--sea-ink-soft)] hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)]"
                }`}
                style={{ fontFamily: "'JetBrains Mono Variable', monospace" }}
                onClick={() => switchFile(f.name)}
              >
                {hasDiags && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />}
                <span>{f.name}</span>
                {fileList.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleCloseFile(f.name); }}
                    className="ml-0.5 flex h-4 w-4 items-center justify-center rounded opacity-0 transition hover:bg-red-500/10 hover:text-red-500 hover:!opacity-100 group-hover:opacity-60"
                    title={`Close ${f.name}`}
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={handleAddFile}
            className="flex shrink-0 items-center border-r border-[var(--line)] px-3 py-2 text-xs text-[var(--sea-ink-soft)] transition hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)]"
            title="New file"
          >
            +
          </button>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2 px-3">
          {/* Version picker */}
          <div className="flex overflow-hidden rounded-md border border-[var(--line)] text-[10px] font-semibold">
            {(["v754", "v757"] as VersionType[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => handleVersionChange(v)}
                className={`px-2 py-1 transition ${
                  syntaxVersion === v
                    ? "bg-[var(--brand-btn)] text-white"
                    : "text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
                }`}
              >
                {v === "v754" ? "7.54" : "7.57"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={run}
            disabled={running}
            className="flex items-center gap-1.5 rounded-full bg-[var(--brand-btn)] px-3 py-1 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 disabled:opacity-60"
          >
            {running ? (
              <>
                <span className="h-3 w-3 animate-spin rounded-full border border-white/30 border-t-white" />
                Running…
              </>
            ) : (
              <>&#9654; Run</>
            )}
          </button>
        </div>
      </div>

      {/* ── Editor ── */}
      <div className="min-h-0 flex-1 overflow-hidden">
        <div
          ref={editorContainerRef}
          className="h-full [&_.cm-editor]:h-full [&_.cm-editor]:outline-none"
        />
      </div>

      {/* ── Output panel ── */}
      <div className="flex shrink-0 flex-col border-t border-[var(--line)]" style={{ height: "220px" }}>
        {/* Tab bar */}
        <div className="flex shrink-0 items-center border-b border-[var(--line)] bg-[var(--foam)]">
          {(
            [
              { key: "output" as OutputTab, label: "Output" },
              { key: "diagnostics" as OutputTab, label: "Diagnostics", badge: errorCount > 0 ? errorCount : undefined },
              ...(showHtmlPreview ? [{ key: "preview" as OutputTab, label: "HTML Preview" }] : []),
            ] as { key: OutputTab; label: string; badge?: number }[]
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setOutputTab(tab.key)}
              className={`flex items-center gap-1.5 border-b-2 px-4 py-2 text-xs font-semibold transition ${
                outputTab === tab.key
                  ? "border-[var(--lagoon-deep)] text-[var(--lagoon-deep)]"
                  : "border-transparent text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
              }`}
            >
              {tab.label}
              {tab.badge !== undefined && (
                <span className="rounded-full bg-red-500/10 px-1.5 py-0.5 text-[10px] font-bold text-red-500">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}

          {wrapped && outputTab === "output" && (
            <span
              className="ml-auto mr-3 text-[10px] text-[var(--sea-ink-soft)] opacity-50"
              title="Code was auto-wrapped in a FORM subroutine"
            >
              auto-wrapped
            </span>
          )}
        </div>

        {/* Panel body */}
        <div className="min-h-0 flex-1 overflow-auto">
          {outputTab === "output" && (
            <pre
              className="h-full px-4 py-3 text-xs leading-relaxed"
              style={{ fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', monospace" }}
            >
              {runError ? (
                <span className="text-red-500">{runError}</span>
              ) : outputLines.length > 0 ? (
                <span className="text-[var(--sea-ink)]">{outputLines.join("\n")}</span>
              ) : (
                <span className="text-[var(--sea-ink-soft)] opacity-40">Press &#9654; Run to execute</span>
              )}
            </pre>
          )}

          {outputTab === "diagnostics" && (
            <div className="divide-y divide-[var(--line)]">
              {allDiagnostics.length === 0 ? (
                <p className="px-4 py-3 text-xs text-[var(--sea-ink-soft)] opacity-40">No issues detected</p>
              ) : (
                allDiagnostics.map((issue, i) => {
                  const fn = issue.getFilename().replace("file:///", "");
                  return (
                    <div
                      key={i}
                      role="button"
                      tabIndex={0}
                      onClick={() => jumpToIssue(issue)}
                      onKeyDown={(e) => e.key === "Enter" && jumpToIssue(issue)}
                      className={`flex cursor-pointer items-start gap-3 px-4 py-2 transition hover:bg-red-500/5 active:bg-red-500/10 ${fn === activeFile ? "" : "opacity-50"}`}
                    >
                      <span className="mt-px shrink-0 rounded-full bg-red-500/10 px-1.5 py-0.5 text-[10px] font-bold text-red-500">
                        {issue.getStart().getRow()}:{issue.getStart().getCol()}
                      </span>
                      <span className="flex-1 text-xs text-[var(--sea-ink)]">{issue.getMessage()}</span>
                      <div className="ml-auto flex shrink-0 flex-col items-end gap-0.5">
                        <span className="text-[10px] text-[var(--sea-ink-soft)] opacity-60">{issue.getKey()}</span>
                        {fn !== activeFile && (
                          <span className="max-w-[120px] truncate text-[10px] text-[var(--sea-ink-soft)] opacity-50" title={fn}>
                            {fn}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {outputTab === "preview" && showHtmlPreview && (
            <iframe
              srcDoc={previewSrcDoc}
              title="HTML Preview"
              sandbox="allow-scripts"
              className="h-full w-full border-0 bg-white"
            />
          )}
        </div>
      </div>
    </div>
  );
}
