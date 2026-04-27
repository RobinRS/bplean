import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import abap from "highlightjs-sap-abap";

const rehypeHighlightOptions = {
  languages: { abap },
  detect: false,
};

interface Props {
  content: string;
  className?: string;
}

export default function MdxRenderer({ content, className = "" }: Props) {
  return (
    <div
      className={`prose prose-sm max-w-none dark:prose-invert
        prose-headings:font-bold prose-headings:text-[var(--sea-ink)]
        prose-p:text-[var(--sea-ink-soft)] prose-p:leading-relaxed
        prose-a:text-[var(--lagoon-deep)] prose-a:no-underline hover:prose-a:underline
        prose-code:text-[var(--sea-ink)] prose-code:bg-transparent
        prose-pre:island-shell prose-pre:rounded-xl prose-pre:p-0
        prose-blockquote:border-[var(--lagoon)] prose-blockquote:text-[var(--sea-ink-soft)]
        prose-strong:text-[var(--sea-ink)]
        sm:prose-base
        ${className}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeHighlight, rehypeHighlightOptions]]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
