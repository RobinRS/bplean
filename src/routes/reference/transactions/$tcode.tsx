import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Hash } from "lucide-react";
import { encodeTableName } from "#/lib/sap-reference";
import { getTcodeByCode } from "#/server/tcodes";
import { getSapTableByName } from "#/server/sap-tables-admin";

export const Route = createFileRoute("/reference/transactions/$tcode")({
  loader: async ({ params }) => {
    const code = params.tcode.replace(/_/g, "/");
    const tx = await getTcodeByCode({ data: code });
    if (!tx) throw notFound();

    const relTableNames = (tx.relatedTables as string[]) ?? [];
    const relTxCodes = (tx.relatedTransactions as string[]) ?? [];

    const [tableDetails, relatedTxDetails] = await Promise.all([
      Promise.all(relTableNames.map((name) => getSapTableByName({ data: name }))),
      Promise.all(relTxCodes.map((c) => getTcodeByCode({ data: c }))),
    ]);

    return {
      tx,
      tableDetails: tableDetails.filter(Boolean) as NonNullable<Awaited<ReturnType<typeof getSapTableByName>>>[],
      relatedTxDetails: relatedTxDetails.filter(Boolean) as NonNullable<Awaited<ReturnType<typeof getTcodeByCode>>>[],
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { tx } = loaderData;
    return {
      meta: [
        { title: `${tx.code} — SAP Transaction Reference | bplean` },
        { name: "description", content: `${tx.description} — module ${((tx.modules as string[]) ?? []).join(", ")} — related tables and transaction details.` },
        { property: "og:title", content: `${tx.code} — ${tx.description}` },
        { property: "og:url", content: `https://bplean.com/reference/transactions/${tx.code.replace(/\//g, "_")}` },
      ],
      links: [{ rel: "canonical", href: `https://bplean.com/reference/transactions/${tx.code.replace(/\//g, "_")}` }],
    };
  },
  component: TransactionPage,
});

const TYPE_STYLES: Record<string, { bg: string; label: string }> = {
  create: { bg: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400", label: "Create" },
  change: { bg: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400", label: "Change" },
  display: { bg: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400", label: "Display" },
  report: { bg: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400", label: "Report" },
  execute: { bg: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400", label: "Execute" },
  config: { bg: "bg-slate-100 text-slate-700 dark:bg-slate-800/60 dark:text-slate-400", label: "Config" },
};

const TABLE_TYPE_BADGE: Record<string, string> = {
  transparent: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
  cluster: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  pool: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  view: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
};

function TransactionPage() {
  const { tx, tableDetails, relatedTxDetails } = Route.useLoaderData();
  const mods = (tx.modules as string[]) ?? [];
  const style = tx.type ? (TYPE_STYLES[tx.type] ?? TYPE_STYLES.config) : TYPE_STYLES.config;

  return (
    <main className="page-wrap px-4 pb-20 pt-10">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-[var(--sea-ink-soft)]">
        <Link to="/reference" className="hover:text-[var(--sea-ink)]">Reference</Link>
        <span>/</span>
        <Link to="/reference" search={{ tab: "transactions" } as any} className="hover:text-[var(--sea-ink)]">Transactions</Link>
        <span>/</span>
        <span className="font-mono font-bold text-[var(--sea-ink)]">{tx.code}</span>
      </nav>

      {/* Hero */}
      <section className="island-shell relative overflow-hidden rounded-[2rem] px-6 py-10 sm:px-10 sm:py-12">
        <p className="island-kicker mb-3">SAP Transaction</p>
        <div className="flex flex-wrap items-start gap-4">
          <h1 className="display-title font-mono text-3xl font-black text-[var(--sea-ink)] sm:text-4xl">
            {tx.code}
          </h1>
          <div className="flex flex-wrap gap-2 pt-1">
            {tx.type && (
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${style.bg}`}>
                {style.label}
              </span>
            )}
            {mods.map((m) => (
              <span key={m} className="rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-3 py-1 text-xs font-semibold text-[var(--sea-ink-soft)]">
                {m}
              </span>
            ))}
          </div>
        </div>
        <p className="mt-3 max-w-2xl text-lg font-medium text-[var(--sea-ink)]">{tx.description}</p>
        {tx.longDesc && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--sea-ink-soft)]">{tx.longDesc}</p>
        )}
        {tx.area && (
          <p className="mt-3 text-sm text-[var(--sea-ink-soft)]">
            Area: <span className="font-semibold text-[var(--sea-ink)]">{tx.area}</span>
          </p>
        )}
      </section>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        {/* Tables */}
        <section>
          <div className="mb-4 flex items-center gap-2">
            <Hash className="h-4 w-4 text-[var(--lagoon-deep)]" />
            <h2 className="text-lg font-bold text-[var(--sea-ink)]">Tables Used</h2>
          </div>
          {tableDetails.length === 0 ? (
            <p className="text-sm text-[var(--sea-ink-soft)]">No tables linked yet.</p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface-strong)]">
              {tableDetails.map((tbl, i) => {
                const tblFields = (tbl.fields as Array<{ name: string; type: string; desc: string; key?: boolean }>) ?? [];
                return (
                  <Link
                    key={tbl.name}
                    to="/reference/tables/$name"
                    params={{ name: encodeTableName(tbl.name) }}
                    className={`flex items-start gap-3 px-4 py-3 no-underline transition hover:bg-[var(--chip-bg)] ${i !== 0 ? "border-t border-[var(--line)]" : ""}`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[var(--lagoon-deep)]">{tbl.name}</span>
                        {tbl.tableType && (
                          <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold capitalize ${TABLE_TYPE_BADGE[tbl.tableType] ?? ""}`}>
                            {tbl.tableType}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--sea-ink-soft)]">{tbl.description}</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {tblFields.filter((f) => f.key).map((f) => (
                          <span key={f.name} className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-700 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-400">
                            {f.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Related transactions */}
        <section>
          <div className="mb-4 flex items-center gap-2">
            <h2 className="text-lg font-bold text-[var(--sea-ink)]">Related Transactions</h2>
          </div>
          {relatedTxDetails.length === 0 ? (
            <p className="text-sm text-[var(--sea-ink-soft)]">No related transactions.</p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface-strong)]">
              {relatedTxDetails.map((rtx, i) => {
                const rs = rtx.type ? (TYPE_STYLES[rtx.type] ?? TYPE_STYLES.config) : TYPE_STYLES.config;
                return (
                  <Link
                    key={rtx.code}
                    to="/reference/transactions/$tcode"
                    params={{ tcode: rtx.code.replace(/\//g, "_") }}
                    className={`flex items-start gap-3 px-4 py-3 no-underline transition hover:bg-[var(--chip-bg)] ${i !== 0 ? "border-t border-[var(--line)]" : ""}`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[var(--sea-ink)]">{rtx.code}</span>
                        {rtx.type && (
                          <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${rs.bg}`}>
                            {rs.label}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--sea-ink-soft)]">{rtx.description}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Back */}
      <div className="mt-14 border-t border-[var(--line)] pt-8">
        <Link
          to="/reference"
          search={{ tab: "transactions" } as any}
          className="text-sm text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]"
        >
          ← All transactions
        </Link>
      </div>
    </main>
  );
}
