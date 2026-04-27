import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, Zap } from "lucide-react";
import { encodeTableName, decodeTableName } from "#/lib/sap-reference";
import { getSapTableByName } from "#/server/sap-tables-admin";
import { getTcodeByCode } from "#/server/tcodes";

export const Route = createFileRoute("/reference/tables/$name")({
  loader: async ({ params }) => {
    const name = decodeTableName(params.name);
    const table = await getSapTableByName({ data: name });
    if (!table) throw notFound();

    const relTx = (table.relatedTransactions as string[]) ?? [];
    const txDetails = await Promise.all(
      relTx.map((code) => getTcodeByCode({ data: code }))
    );

    return {
      table,
      txDetails: txDetails.filter(Boolean) as NonNullable<Awaited<ReturnType<typeof getTcodeByCode>>>[],
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { table } = loaderData;
    const encodedName = encodeTableName(table.name);
    return {
      meta: [
        { title: `${table.name} — SAP Table Reference | bplean` },
        { name: "description", content: `${table.description} — fields, key columns, and related transactions.` },
        { property: "og:title", content: `${table.name} — ${table.description}` },
        { property: "og:url", content: `https://bplean.com/reference/tables/${encodedName}` },
      ],
      links: [{ rel: "canonical", href: `https://bplean.com/reference/tables/${encodedName}` }],
    };
  },
  component: TablePage,
});

const TABLE_TYPE_BADGE: Record<string, string> = {
  transparent: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
  cluster: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  pool: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  view: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
};

const TYPE_BADGE: Record<string, string> = {
  create: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  change: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  display: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  report: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  execute: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  config: "bg-slate-100 text-slate-700 dark:bg-slate-800/60 dark:text-slate-400",
};

function TablePage() {
  const { table, txDetails } = Route.useLoaderData();
  const mods = (table.modules as string[]) ?? [];
  const fields = (table.fields as Array<{ name: string; type: string; desc: string; key?: boolean }>) ?? [];
  const relatedTables = (table.relatedTables as string[]) ?? [];

  return (
    <main className="page-wrap px-4 pb-20 pt-10">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-[var(--sea-ink-soft)]">
        <Link to="/reference" className="hover:text-[var(--sea-ink)]">Reference</Link>
        <span>/</span>
        <Link to="/reference" search={{ tab: "tables" } as any} className="hover:text-[var(--sea-ink)]">Tables</Link>
        <span>/</span>
        <span className="font-mono font-bold text-[var(--sea-ink)]">{table.name}</span>
      </nav>

      {/* Hero */}
      <section className="island-shell relative overflow-hidden rounded-[2rem] px-6 py-10 sm:px-10 sm:py-12">
        <p className="island-kicker mb-3">SAP Table</p>
        <div className="flex flex-wrap items-start gap-4">
          <h1 className="display-title font-mono text-3xl font-black text-[var(--lagoon-deep)] sm:text-4xl">
            {table.name}
          </h1>
          <div className="flex flex-wrap gap-2 pt-1">
            {table.tableType && (
              <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${TABLE_TYPE_BADGE[table.tableType] ?? ""}`}>
                {table.tableType}
              </span>
            )}
            {mods.map((m) => (
              <span key={m} className="rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-3 py-1 text-xs font-semibold text-[var(--sea-ink-soft)]">
                {m}
              </span>
            ))}
          </div>
        </div>
        <p className="mt-3 max-w-2xl text-lg font-medium text-[var(--sea-ink)]">{table.description}</p>
        {table.longDesc && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--sea-ink-soft)]">{table.longDesc}</p>
        )}
      </section>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Fields */}
        <section>
          {fields.length > 0 ? (
            <>
              <h2 className="mb-4 text-lg font-bold text-[var(--sea-ink)]">Table Fields</h2>
              <div className="overflow-x-auto rounded-xl border border-[var(--line)]">
                <table className="w-full text-sm">
                  <thead className="bg-[var(--chip-bg)]">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[var(--sea-ink-soft)]">Field</th>
                      <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[var(--sea-ink-soft)]">Type</th>
                      <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[var(--sea-ink-soft)]">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fields.map((field, i) => (
                      <tr
                        key={field.name}
                        className={`${i % 2 === 0 ? "bg-[var(--surface-strong)]" : "bg-[var(--chip-bg)]/40"} ${field.key ? "font-semibold" : ""}`}
                      >
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[var(--sea-ink)]">{field.name}</span>
                            {field.key && (
                              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                                KEY
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 font-mono text-xs text-[var(--sea-ink-soft)]">{field.type}</td>
                        <td className="px-4 py-2.5 text-[var(--sea-ink-soft)]">{field.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p className="text-sm text-[var(--sea-ink-soft)]">No field definitions stored yet.</p>
          )}

          {/* Related tables */}
          {relatedTables.length > 0 && (
            <div className="mt-8">
              <h2 className="mb-4 text-lg font-bold text-[var(--sea-ink)]">Related Tables</h2>
              <div className="flex flex-wrap gap-2">
                {relatedTables.map((name) => (
                  <Link
                    key={name}
                    to="/reference/tables/$name"
                    params={{ name: encodeTableName(name) }}
                    className="flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface-strong)] px-3 py-2 font-mono text-sm font-bold text-[var(--lagoon-deep)] no-underline transition hover:bg-[var(--chip-bg)]"
                  >
                    {name}
                    <ArrowRight className="h-3 w-3 opacity-50" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Transactions */}
        <aside>
          <div className="mb-4 flex items-center gap-2">
            <Zap className="h-4 w-4 text-[var(--lagoon-deep)]" />
            <h2 className="text-lg font-bold text-[var(--sea-ink)]">
              Transactions using this table
            </h2>
          </div>
          {txDetails.length === 0 ? (
            <p className="text-sm text-[var(--sea-ink-soft)]">No transactions linked yet.</p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface-strong)]">
              {txDetails.map((tx, i) => (
                <Link
                  key={tx.code}
                  to="/reference/transactions/$tcode"
                  params={{ tcode: tx.code.replace(/\//g, "_") }}
                  className={`flex items-start gap-3 px-4 py-3 no-underline transition hover:bg-[var(--chip-bg)] ${i !== 0 ? "border-t border-[var(--line)]" : ""}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[var(--sea-ink)]">{tx.code}</span>
                      {tx.type && (
                        <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold capitalize ${TYPE_BADGE[tx.type] ?? ""}`}>
                          {tx.type}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--sea-ink-soft)]">{tx.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </aside>
      </div>

      {/* Back */}
      <div className="mt-14 border-t border-[var(--line)] pt-8">
        <Link
          to="/reference"
          search={{ tab: "tables" } as any}
          className="text-sm text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]"
        >
          ← All tables
        </Link>
      </div>
    </main>
  );
}
