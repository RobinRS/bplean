import { createFileRoute } from "@tanstack/react-router";
import { Suspense, lazy } from "react";

const PlaygroundEditor = lazy(() => import("#/components/PlaygroundEditor"));

export const Route = createFileRoute("/playground")({
  validateSearch: (search: Record<string, unknown>) => ({
    code: typeof search.code === "string" ? search.code : undefined,
  }),
  head: () => ({
    meta: [
      { title: 'ABAP Playground — Run ABAP in the Browser | bplean' },
      { name: 'description', content: 'Write and execute ABAP code instantly in your browser. Powered by the OpenABAP runtime — no SAP system or installation needed.' },
      { property: 'og:title', content: 'ABAP Playground — Run ABAP in the Browser' },
      { property: 'og:description', content: 'Write and execute ABAP code instantly in your browser. Powered by the OpenABAP runtime — no SAP system or installation needed.' },
      { property: 'og:url', content: 'https://bplean.com/playground' },
    ],
    links: [{ rel: 'canonical', href: 'https://bplean.com/playground' }],
  }),
  component: PlaygroundPage,
});

function PlaygroundPage() {
  const { code: encodedCode } = Route.useSearch();

  let initialCode: string | undefined;
  if (encodedCode) {
    try {
      initialCode = decodeURIComponent(escape(atob(encodedCode)));
    } catch {
      initialCode = undefined;
    }
  }

  return (
    <main className="page-wrap px-4 pb-8 pt-6">
      <div className="mb-6">
        <p className="island-kicker mb-1">Live environment</p>
        <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
          ABAP Playground
        </h1>
        <p className="mt-2 text-[var(--sea-ink-soft)]">
          Write and run ABAP code directly in your browser — no SAP system required.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="island-shell rounded-2xl px-8 py-14 text-center text-sm text-[var(--sea-ink-soft)]">
            Loading editor…
          </div>
        }
      >
        <PlaygroundEditor initialCode={initialCode} />
      </Suspense>
    </main>
  );
}
