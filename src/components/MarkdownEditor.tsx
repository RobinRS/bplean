import { useEffect, useRef } from "react";
import { EditorView, basicSetup } from "codemirror";
import { EditorState } from "@codemirror/state";
import { markdown } from "@codemirror/lang-markdown";

const editorTheme = EditorView.theme({
  "&": {
    fontSize: "13px",
    fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', monospace",
    backgroundColor: "transparent",
    height: "100%",
  },
  ".cm-scroller": { overflow: "auto" },
  ".cm-content": { padding: "16px 0", minHeight: "100%" },
  ".cm-line": { padding: "0 16px" },
  ".cm-focused": { outline: "none" },
  ".cm-gutters": {
    backgroundColor: "transparent",
    borderRight: "1px solid var(--line)",
    color: "var(--sea-ink-soft)",
    opacity: "0.5",
  },
  ".cm-activeLineGutter": { backgroundColor: "rgba(79,184,178,0.08)" },
  ".cm-activeLine": { backgroundColor: "rgba(79,184,178,0.05)" },
  ".cm-selectionBackground": { backgroundColor: "rgba(79,184,178,0.18)" },
  "&.cm-focused .cm-selectionBackground": {
    backgroundColor: "rgba(79,184,178,0.25)",
  },
  ".cm-cursor": { borderLeftColor: "var(--lagoon)" },
  // Markdown-specific styles
  ".cm-header": { color: "var(--sea-ink)", fontWeight: "bold" },
  ".cm-strong": { fontWeight: "bold" },
  ".cm-em": { fontStyle: "italic" },
  ".cm-link": { color: "var(--lagoon-deep)" },
  ".cm-url": { color: "var(--lagoon-deep)", opacity: "0.7" },
  ".cm-quote": { color: "var(--sea-ink-soft)" },
  ".cm-code": {
    fontFamily: "inherit",
    backgroundColor: "rgba(79,184,178,0.08)",
    borderRadius: "3px",
    padding: "0 2px",
  },
});

interface Props {
  value: string;
  onChange: (value: string) => void;
  minHeight?: string;
}

export default function MarkdownEditor({
  value,
  onChange,
  minHeight = "480px",
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!containerRef.current || viewRef.current) return;

    viewRef.current = new EditorView({
      state: EditorState.create({
        doc: value,
        extensions: [
          basicSetup,
          markdown(),
          editorTheme,
          EditorView.lineWrapping,
          EditorView.updateListener.of((update) => {
            if (!update.docChanged) return;
            onChangeRef.current(update.state.doc.toString());
          }),
        ],
      }),
      parent: containerRef.current,
    });

    return () => {
      viewRef.current?.destroy();
      viewRef.current = null;
    };
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  return (
    <div
      ref={containerRef}
      style={{ minHeight }}
      className="[&_.cm-editor]:h-full [&_.cm-editor]:outline-none"
    />
  );
}
