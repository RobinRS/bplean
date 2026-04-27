import { useCallback, useEffect, useRef, useState } from "react";
import { EditorView, basicSetup } from "codemirror";
import { EditorState } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import { defaultKeymap } from "@codemirror/commands";
import { AbapTranspilerService, type Version as VersionType, Version, type Issue } from "../lib/abap-service";

const editorTheme = EditorView.theme({
  "&": {
    fontSize: "13px",
    fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', monospace",
    backgroundColor: "transparent",
  },
  ".cm-content": { padding: "12px 0" },
  ".cm-line": { padding: "0 16px" },
  ".cm-focused": { outline: "none" },
  ".cm-gutters": { backgroundColor: "transparent", borderRight: "1px solid var(--line)" },
  ".cm-activeLineGutter": { backgroundColor: "rgba(79,184,178,0.08)" },
  ".cm-activeLine": { backgroundColor: "rgba(79,184,178,0.05)" },
  ".cm-selectionBackground": { backgroundColor: "rgba(79,184,178,0.18)" },
  "&.cm-focused .cm-selectionBackground": { backgroundColor: "rgba(79,184,178,0.25)" },
});

interface Props {
  initialCode?: string;
  embedded?: boolean;
}

export default function PlaygroundEditor({ initialCode, embedded = false }: Props) {
  const [syntaxVersion, setSyntaxVersion] = useState<VersionType>(Version.v757);
  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const serviceRef = useRef<AbapTranspilerService | null>(null);
  const [lines, setLines] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [wrapped, setWrapped] = useState(false);
  const [diagnostics, setDiagnostics] = useState<Issue[]>([]);
  const checkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    serviceRef.current = new AbapTranspilerService();
    if (!editorRef.current || viewRef.current) return;
    viewRef.current = new EditorView({
      state: EditorState.create({
        doc: initialCode ?? AbapTranspilerService.defaultCode(Version.v757),
        extensions: [
          basicSetup,
          keymap.of(defaultKeymap),
          editorTheme,
          EditorView.updateListener.of((update) => {
            if (!update.docChanged) return;
            if (checkTimerRef.current) clearTimeout(checkTimerRef.current);
            checkTimerRef.current = setTimeout(async () => {
              if (!serviceRef.current || !viewRef.current) return;
              serviceRef.current.addOrUpdateFile("zmain.prog.abap", viewRef.current.state.doc.toString());
              setDiagnostics(serviceRef.current.checkErrors());
            }, 600);
          }),
        ],
      }),
      parent: editorRef.current,
    });
    return () => {
      viewRef.current?.destroy();
      viewRef.current = null;
    };
  }, []);

  function handleVersionChange(v: VersionType) {
    setSyntaxVersion(v);
    const rawConfig = (serviceRef.current?.getConfig() as any)?.get?.();
    if (!rawConfig) return;
    const temp = JSON.parse(JSON.stringify(rawConfig));
    temp.syntax.version = v;

    serviceRef.current?.updateConfig(JSON.stringify(temp, undefined, 2));
    if (!viewRef.current || initialCode) return;
    viewRef.current.dispatch({
      changes: {
        from: 0,
        to: viewRef.current.state.doc.length,
        insert: AbapTranspilerService.defaultCode(v),
      },
    });
  }

  const run = useCallback(async () => {
    if (!viewRef.current || !serviceRef.current) return;
    const code = viewRef.current.state.doc.toString();
    setRunning(true);
    setLines([]);
    setError(null);
    try {
      serviceRef.current.addOrUpdateFile("zmain.prog.abap", code);

      const result = await serviceRef.current.runFiles("zmain.prog.abap");
      setWrapped(result.wrapped);
      setLines(result.outputLines.length ? result.outputLines : ["(no output)"]);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRunning(false);
    }
  }, []);

  function handleShare() {
    if (!viewRef.current) return;
    const code = viewRef.current.state.doc.toString();
    const encoded = btoa(unescape(encodeURIComponent(code)));
    const url = `${window.location.origin}/playground?code=${encoded}`;
    navigator.clipboard.writeText(url);
  }

  const minEditorHeight = embedded ? "160px" : "320px";

  return (
    <div className={`flex flex-col gap-3 ${embedded ? "" : "h-full"}`}>
      {/* Editor panel */}
      <div className="island-shell overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-2">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--sea-ink-soft)]">
              ABAP
            </span>
            <div className="flex rounded-lg border border-[var(--line)] overflow-hidden text-xs font-semibold">
              {(["v754", "v757"] as VersionType[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => handleVersionChange(v)}
                  className={`px-2.5 py-1 transition ${
                    syntaxVersion === v
                      ? "bg-[var(--brand-btn)] text-white"
                      : "text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
                  }`}
                >
                  {v === "v754" ? "7.54" : "7.57"}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!embedded && (
              <button
                type="button"
                onClick={handleShare}
                className="rounded-lg border border-[var(--line)] px-3 py-1 text-xs font-semibold text-[var(--sea-ink-soft)] transition hover:text-[var(--sea-ink)]"
              >
                Share
              </button>
            )}
            <button
              type="button"
              onClick={run}
              disabled={running}
              className="rounded-full bg-[var(--brand-btn)] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              {running ? "Running…" : "▶ Run"}
            </button>
          </div>
        </div>
        <div
          ref={editorRef}
          style={{ minHeight: minEditorHeight }}
          className="[&_.cm-editor]:outline-none"
        />
      </div>

      {/* Diagnostics panel */}
      <div className="island-shell overflow-hidden rounded-2xl">
        <div className="border-b border-[var(--line)] px-4 py-2 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--sea-ink-soft)]">
            Diagnostics
          </span>
          {diagnostics.length > 0 && (
            <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-xs font-semibold text-red-500">
              {diagnostics.length}
            </span>
          )}
        </div>
        <div className="min-h-[60px] divide-y divide-[var(--line)]">
          {diagnostics.length === 0 ? (
            <p className="px-4 py-3 text-xs text-[var(--sea-ink-soft)] opacity-40">No issues</p>
          ) : (
            diagnostics.map((issue, i) => (
              <div key={i} className="flex items-start gap-3 px-4 py-2">
                <span className="mt-0.5 shrink-0 text-xs font-semibold text-red-500">
                  {issue.getStart().getRow() + 1}:{issue.getStart().getCol() + 1}
                </span>
                <span className="text-xs text-[var(--sea-ink)]">{issue.getMessage()}</span>
                <span className="ml-auto shrink-0 text-xs text-[var(--sea-ink-soft)] opacity-60">{issue.getKey()}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Output panel */}
      <div className="island-shell overflow-hidden rounded-2xl">
        <div className="border-b border-[var(--line)] px-4 py-2 flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--sea-ink-soft)]">
            Output
          </span>
          {wrapped && (
            <span
              title="Code was auto-wrapped in a FORM to support inline DATA declarations"
              className="text-xs text-[var(--sea-ink-soft)] opacity-50"
            >*</span>
          )}
        </div>
        <pre
          className="min-h-[80px] overflow-auto px-4 py-3 font-mono text-sm leading-relaxed"
          style={{ fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', monospace" }}
        >
          {error ? (
            <span className="text-red-500">{error}</span>
          ) : lines.length > 0 ? (
            <span className="text-[var(--sea-ink)]">{lines.join("\n")}</span>
          ) : (
            <span className="text-[var(--sea-ink-soft)] opacity-40">
              Press ▶ Run to execute your ABAP code
            </span>
          )}
        </pre>
      </div>
    </div>
  );
}
