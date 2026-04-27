import { createFileRoute, Link, useSearch, useNavigate } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Hash, Zap } from "lucide-react";
import { z } from "zod";
import { encodeTableName } from "#/lib/sap-reference";
import { getPublicSapTables } from "#/server/sap-tables-admin";
import { getPublicTcodes } from "#/server/tcodes";

const searchSchema = z.object({
  q: z.string().optional(),
  tab: z.enum(["tables", "transactions"]).optional(),
  mod: z.string().optional(),
});

const MODULES_FOR_FILTER = ["ALL", "MM", "SD", "FI", "CO", "HCM", "PP", "BASIS", "ABAP"] as const;

export const Route = createFileRoute("/reference/")({
  validateSearch: searchSchema,
  loader: async () => {
    const [tables, txCodes] = await Promise.all([
      getPublicSapTables(),
      getPublicTcodes(),
    ]);
    return { tables, txCodes };
  },
  head: () => ({
    meta: [
      { title: "Table & Transaction Reference — bplean" },
      { name: "description", content: "Search SAP tables (MARA, EKKO, VBAK, BKPF…) and transactions (ME21N, VA01, FB01…) with cross-linked references between them." },
      { property: "og:title", content: "Table & Transaction Reference — bplean" },
      { property: "og:url", content: "https://bplean.com/reference" },
    ],
    links: [{ rel: "canonical", href: "https://bplean.com/reference" }],
  }),
  component: ReferencePage,
});

const TYPE_BADGE: Record<string, string> = {
  create: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  change: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  display: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  report: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  execute: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  config: "bg-slate-100 text-slate-700 dark:bg-slate-800/60 dark:text-slate-400",
};

const TABLE_TYPE_BADGE: Record<string, string> = {
  transparent: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
  cluster: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  pool: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  view: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
};

function ReferencePage() {
  const { tables: allTables, txCodes: allTxCodes } = Route.useLoaderData();
  const search = useSearch({ from: "/reference/" });
  const navigate = useNavigate({ from: "/reference/" });

  const [q, setQ] = useState(search.q ?? "");
  const tab = search.tab ?? "tables";
  const activeMod = search.mod ?? "ALL";

  function setTab(t: "tables" | "transactions") {
    navigate({ search: (prev) => ({ ...prev, tab: t }) });
  }

  function setMod(m: string) {
    navigate({ search: (prev) => ({ ...prev, mod: m }) });
  }

  function handleSearch(value: string) {
    setQ(value);
    navigate({ search: (prev) => ({ ...prev, q: value || undefined }) });
  }

  const filteredTables = useMemo(() => {
    const lq = q.toLowerCase();
    let results = q
      ? allTables.filter(
          (t) =>
            t.name.toLowerCase().includes(lq) ||
            (t.description ?? "").toLowerCase().includes(lq) ||
            (t.modules as string[])?.some((m) => m.toLowerCase().includes(lq))
        )
      : allTables;
    if (activeMod !== "ALL") {
      results = results.filter((t) => (t.modules as string[])?.includes(activeMod));
    }
    return results;
  }, [q, activeMod, allTables]);

  const filteredTransactions = useMemo(() => {
    const lq = q.toLowerCase();
    let results = q
      ? allTxCodes.filter(
          (t) =>
            t.code.toLowerCase().includes(lq) ||
            (t.description ?? "").toLowerCase().includes(lq) ||
            (t.area ?? "").toLowerCase().includes(lq) ||
            (t.modules as string[])?.some((m) => m.toLowerCase().includes(lq))
        )
      : allTxCodes;
    if (activeMod !== "ALL") {
      results = results.filter((t) => (t.modules as string[])?.includes(activeMod));
    }
    return results;
  }, [q, activeMod, allTxCodes]);

  return (
    <main className="page-wrap px-4 pb-20 pt-10">
      {/* Hero */}
      <section className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-6 py-12 sm:px-12 sm:py-16">
        <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(79,184,178,0.24),transparent_66%)]" />
        <p className="island-kicker mb-3">Reference</p>
        <h1 className="display-title mb-4 text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
          Tables & Transactions
        </h1>
        <p className="mb-6 max-w-2xl text-base text-[var(--sea-ink-soft)]">
          Search SAP tables and transaction codes. Click any table to see which transactions read or write it — click any transaction to see which tables it touches.
        </p>

        {/* Search */}
        <div className="flex max-w-xl overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface-strong)] focus-within:border-[var(--lagoon)] focus-within:ring-2 focus-within:ring-[var(--lagoon)]/20">
          <span className="flex items-center pl-4 text-[var(--sea-ink-soft)]">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="search"
            value={q}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search tables (MARA, EKKO…) or transactions (ME21N, VA01…)"
            className="flex-1 bg-transparent px-3 py-3 text-sm text-[var(--sea-ink)] outline-none placeholder:text-[var(--sea-ink-soft)]"
          />
        </div>
      </section>

      {/* Tabs + module filter */}
      <section className="mt-8 flex flex-wrap items-center justify-between gap-4">
        {/* Tabs */}
        <div className="flex overflow-hidden rounded-xl border border-[var(--line)]">
          <button
            onClick={() => setTab("tables")}
            className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold transition ${
              tab === "tables"
                ? "bg-[var(--brand-btn)] text-white"
                : "bg-[var(--surface-strong)] text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
            }`}
          >
            <Hash className="h-3.5 w-3.5" />
            Tables <span className="opacity-60">({filteredTables.length})</span>
          </button>
          <button
            onClick={() => setTab("transactions")}
            className={`flex items-center gap-2 border-l border-[var(--line)] px-5 py-2.5 text-sm font-semibold transition ${
              tab === "transactions"
                ? "bg-[var(--brand-btn)] text-white"
                : "bg-[var(--surface-strong)] text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            Transactions <span className="opacity-60">({filteredTransactions.length})</span>
          </button>
        </div>

        {/* Module filter */}
        <div className="flex flex-wrap gap-2">
          {MODULES_FOR_FILTER.map((m) => (
            <button
              key={m}
              onClick={() => setMod(m)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                activeMod === m
                  ? "bg-[var(--brand-btn)] text-white"
                  : "border border-[var(--line)] bg-[var(--chip-bg)] text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
              }`}
            >
              {m === "ALL" ? "All" : m}
            </button>
          ))}
        </div>
      </section>

      {/* Results */}
      <section className="mt-6">
        {tab === "tables" ? (
          filteredTables.length === 0 ? (
            <Empty label="tables" />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[var(--line)]">
              {filteredTables.map((tbl, i) => {
                const mods = (tbl.modules as string[]) ?? [];
                const relTx = (tbl.relatedTransactions as string[]) ?? [];
                return (
                  <Link
                    key={tbl.name}
                    to="/reference/tables/$name"
                    params={{ name: encodeTableName(tbl.name) }}
                    className={`flex items-start gap-4 px-5 py-4 no-underline transition hover:bg-[var(--chip-bg)] ${i !== 0 ? "border-t border-[var(--line)]" : ""}`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-base font-bold text-[var(--lagoon-deep)]">
                          {tbl.name}
                        </span>
                        {tbl.tableType && (
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${TABLE_TYPE_BADGE[tbl.tableType] ?? ""}`}>
                            {tbl.tableType}
                          </span>
                        )}
                        <div className="flex flex-wrap gap-1">
                          {mods.map((m) => (
                            <span key={m} className="rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--sea-ink-soft)]">
                              {m}
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className="mt-0.5 text-sm text-[var(--sea-ink-soft)]">{tbl.description}</p>
                      {relTx.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {relTx.slice(0, 5).map((tc) => (
                            <span key={tc} className="rounded border border-[var(--line)] bg-[var(--surface-strong)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--sea-ink-soft)]">
                              {tc}
                            </span>
                          ))}
                          {relTx.length > 5 && (
                            <span className="text-[10px] text-[var(--sea-ink-soft)]">+{relTx.length - 5} more</span>
                          )}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )
        ) : (
          filteredTransactions.length === 0 ? (
            <Empty label="transactions" />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[var(--line)]">
              {filteredTransactions.map((tx, i) => {
                const mods = (tx.modules as string[]) ?? [];
                const relTables = (tx.relatedTables as string[]) ?? [];
                return (
                  <Link
                    key={tx.code}
                    to="/reference/transactions/$tcode"
                    params={{ tcode: tx.code.replace(/\//g, "_") }}
                    className={`flex items-start gap-4 px-5 py-4 no-underline transition hover:bg-[var(--chip-bg)] ${i !== 0 ? "border-t border-[var(--line)]" : ""}`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-base font-bold text-[var(--sea-ink)]">
                          {tx.code}
                        </span>
                        {tx.type && (
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${TYPE_BADGE[tx.type] ?? ""}`}>
                            {tx.type}
                          </span>
                        )}
                        <div className="flex flex-wrap gap-1">
                          {mods.map((m) => (
                            <span key={m} className="rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--sea-ink-soft)]">
                              {m}
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className="mt-0.5 text-sm text-[var(--sea-ink-soft)]">{tx.description}</p>
                      {tx.area && <p className="mt-0.5 text-xs text-[var(--sea-ink-soft)] opacity-70">{tx.area}</p>}
                      {relTables.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {relTables.slice(0, 5).map((t) => (
                            <span key={t} className="rounded border border-[var(--line)] bg-[var(--surface-strong)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--lagoon-deep)]">
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )
        )}
      </section>
    </main>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <div className="island-shell rounded-2xl py-14 text-center">
      <p className="text-xl">🔍</p>
      <p className="mt-2 text-sm text-[var(--sea-ink-soft)]">No {label} match your search.</p>
    </div>
  );
}
