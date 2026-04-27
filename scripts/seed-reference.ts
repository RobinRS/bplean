import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { eq } from "drizzle-orm";
import * as schema from "../src/server/db/schema";
import { SAP_MODULES } from "../src/lib/modules";
import { SAP_TABLES, SAP_TRANSACTIONS } from "../src/lib/sap-reference";
import { randomUUID } from "crypto";

const sqlite = new Database("./data/academy.db");
sqlite.run("PRAGMA journal_mode = WAL");
sqlite.run("PRAGMA foreign_keys = ON");
const db = drizzle(sqlite, { schema });

async function seed() {
  console.log("Seeding reference data…");

  // ── 1. SAP Tables ──────────────────────────────────────────────────────────
  console.log(`  Upserting ${SAP_TABLES.length} SAP tables…`);
  for (const t of SAP_TABLES) {
    const existing = await db
      .select({ id: schema.sapTables.id })
      .from(schema.sapTables)
      .where(eq(schema.sapTables.name, t.name))
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(schema.sapTables)
        .set({
          description: t.description,
          longDesc: t.longDesc ?? null,
          tableType: t.tableType,
          modules: t.module,
          fields: t.fields,
          relatedTransactions: t.relatedTransactions,
          relatedTables: t.relatedTables ?? [],
        })
        .where(eq(schema.sapTables.id, existing[0].id));
    } else {
      await db.insert(schema.sapTables).values({
        id: randomUUID(),
        name: t.name,
        description: t.description,
        longDesc: t.longDesc ?? null,
        tableType: t.tableType,
        modules: t.module,
        fields: t.fields,
        relatedTransactions: t.relatedTransactions,
        relatedTables: t.relatedTables ?? [],
      });
    }
  }

  // ── 2. SAP Transactions (TCodes) ───────────────────────────────────────────
  console.log(`  Upserting ${SAP_TRANSACTIONS.length} TCodes…`);
  for (const tx of SAP_TRANSACTIONS) {
    const existing = await db
      .select({ id: schema.tcodes.id })
      .from(schema.tcodes)
      .where(eq(schema.tcodes.code, tx.code))
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(schema.tcodes)
        .set({
          description: tx.description,
          longDesc: tx.longDesc ?? null,
          area: tx.area,
          type: tx.type,
          modules: tx.module,
          relatedTables: tx.relatedTables,
          relatedTransactions: tx.relatedTransactions ?? [],
        })
        .where(eq(schema.tcodes.id, existing[0].id));
    } else {
      await db.insert(schema.tcodes).values({
        id: randomUUID(),
        code: tx.code,
        description: tx.description,
        longDesc: tx.longDesc ?? null,
        area: tx.area,
        type: tx.type,
        modules: tx.module,
        relatedTables: tx.relatedTables,
        relatedTransactions: tx.relatedTransactions ?? [],
      });
    }
  }

  // ── 3. Modules ─────────────────────────────────────────────────────────────
  console.log(`  Upserting ${SAP_MODULES.length} modules…`);
  for (let i = 0; i < SAP_MODULES.length; i++) {
    const m = SAP_MODULES[i];

    const existing = await db
      .select({ id: schema.modules.id })
      .from(schema.modules)
      .where(eq(schema.modules.slug, m.id))
      .limit(1);

    let moduleId: string;
    if (existing.length > 0) {
      moduleId = existing[0].id;
      await db
        .update(schema.modules)
        .set({
          title: m.title,
          abbr: m.abbr,
          description: m.desc,
          longDescription: m.longDesc,
          topics: m.topics,
          color: m.color,
          border: m.border,
          abbrColor: m.abbrColor,
          bg: m.bg,
          docBook: m.docBook,
          docSlug: m.docSlug,
          category: m.category,
          sortOrder: i,
          published: true,
          updatedAt: new Date(),
        })
        .where(eq(schema.modules.id, moduleId));
    } else {
      moduleId = randomUUID();
      await db.insert(schema.modules).values({
        id: moduleId,
        slug: m.id,
        title: m.title,
        abbr: m.abbr,
        description: m.desc,
        longDescription: m.longDesc,
        topics: m.topics,
        color: m.color,
        border: m.border,
        abbrColor: m.abbrColor,
        bg: m.bg,
        docBook: m.docBook,
        docSlug: m.docSlug,
        category: m.category,
        sortOrder: i,
        published: true,
      });
    }

    // ── 3a. Module → TCode links ──────────────────────────────────────────
    await db
      .delete(schema.moduleTcodeLinks)
      .where(eq(schema.moduleTcodeLinks.moduleId, moduleId));

    for (const tx of m.transactions) {
      // Ensure the tcode exists (some module-specific ones may not be in SAP_TRANSACTIONS)
      let tcodeRow = await db
        .select({ id: schema.tcodes.id })
        .from(schema.tcodes)
        .where(eq(schema.tcodes.code, tx.code))
        .limit(1);

      if (tcodeRow.length === 0) {
        const newId = randomUUID();
        await db.insert(schema.tcodes).values({
          id: newId,
          code: tx.code,
          description: tx.desc,
          modules: [m.abbr],
        });
        tcodeRow = [{ id: newId }];
      }

      await db
        .insert(schema.moduleTcodeLinks)
        .values({ moduleId, tcodeId: tcodeRow[0].id })
        .onConflictDoNothing();
    }

    // ── 3b. Module → Table links ──────────────────────────────────────────
    await db
      .delete(schema.moduleTableLinks)
      .where(eq(schema.moduleTableLinks.moduleId, moduleId));

    for (const tbl of m.tables) {
      let tableRow = await db
        .select({ id: schema.sapTables.id })
        .from(schema.sapTables)
        .where(eq(schema.sapTables.name, tbl.name))
        .limit(1);

      if (tableRow.length === 0) {
        const newId = randomUUID();
        await db.insert(schema.sapTables).values({
          id: newId,
          name: tbl.name,
          description: tbl.desc,
          modules: [m.abbr],
          fields: [],
          relatedTransactions: [],
          relatedTables: [],
        });
        tableRow = [{ id: newId }];
      }

      await db
        .insert(schema.moduleTableLinks)
        .values({ moduleId, tableId: tableRow[0].id })
        .onConflictDoNothing();
    }

    // ── 3c. Module → Process links ────────────────────────────────────────
    if (!m.processes?.length) continue;

    await db
      .delete(schema.moduleProcessLinks)
      .where(eq(schema.moduleProcessLinks.moduleId, moduleId));

    for (const proc of m.processes) {
      // Look for existing process by title + abbr
      const existingProc = await db
        .select({ id: schema.moduleProcesses.id })
        .from(schema.moduleProcesses)
        .where(eq(schema.moduleProcesses.abbr, proc.abbr))
        .limit(1);

      let processId: string;
      if (existingProc.length > 0) {
        processId = existingProc[0].id;
        await db
          .update(schema.moduleProcesses)
          .set({ title: proc.title, abbr: proc.abbr })
          .where(eq(schema.moduleProcesses.id, processId));
        await db
          .delete(schema.processSteps)
          .where(eq(schema.processSteps.processId, processId));
      } else {
        processId = randomUUID();
        await db.insert(schema.moduleProcesses).values({
          id: processId,
          title: proc.title,
          abbr: proc.abbr,
        });
      }

      // Insert steps
      for (let si = 0; si < proc.steps.length; si++) {
        const step = proc.steps[si];
        await db.insert(schema.processSteps).values({
          id: randomUUID(),
          processId,
          tcodeCode: step.code,
          label: step.label,
          stepOrder: si,
        });
      }

      await db
        .insert(schema.moduleProcessLinks)
        .values({ moduleId, processId })
        .onConflictDoNothing();
    }
  }

  console.log("Done.");
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
