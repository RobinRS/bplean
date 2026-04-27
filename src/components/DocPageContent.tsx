import { ChevronRight } from "lucide-react";
import { findBook, findSection } from "#/lib/docs";
import type { DocPage } from "#/lib/docs";
import MdxRenderer from "#/components/MdxRenderer";

export default function DocPageContent({ page }: { page: DocPage }) {
  const book = findBook(page.slug);
  const section = findSection(page.slug);

  return (
    <>
      {(book || section) && (
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--sea-ink-soft)]">
          {book && <span className="island-kicker">{book.icon} {book.title}</span>}
          {book && section && <ChevronRight className="h-3 w-3 opacity-50" />}
          {section && <span className="island-kicker">{section.title}</span>}
          <ChevronRight className="h-3 w-3 opacity-50" />
        </div>
      )}
      <h1 className="display-title mb-6 text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
        {page.title}
      </h1>
      <MdxRenderer content={page.content} />
    </>
  );
}
