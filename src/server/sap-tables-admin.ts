import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { eq, asc, like, or } from "drizzle-orm";
import { db } from "#/server/db";
import { sapTables, moduleTableLinks, processTableLinks } from "#/server/db/schema";
import { auth } from "#/server/auth";
import { randomUUID } from "crypto";

async function requireAdmin() {
  const request = getRequest();
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) throw new Error("Unauthorized");
  if (session.user.role !== "admin") throw new Error("Forbidden");
}

export const getAllSapTables = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  return db.select().from(sapTables).orderBy(asc(sapTables.name));
});

export const getPublicSapTables = createServerFn({ method: "GET" }).handler(async () => {
  return db.select().from(sapTables).orderBy(asc(sapTables.name));
});

export const getSapTable = createServerFn({ method: "GET" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAdmin();
    const [row] = await db.select().from(sapTables).where(eq(sapTables.id, id)).limit(1);
    return row ?? null;
  });

export const getSapTableByName = createServerFn({ method: "GET" })
  .inputValidator((name: string) => name)
  .handler(async ({ data: name }) => {
    const [row] = await db.select().from(sapTables).where(eq(sapTables.name, name.toUpperCase())).limit(1);
    return row ?? null;
  });

export const searchPublicSapTables = createServerFn({ method: "GET" })
  .inputValidator((data: { q?: string; mod?: string }) => data)
  .handler(async ({ data: { q, mod } }) => {
    let query = db.select().from(sapTables).orderBy(asc(sapTables.name)).$dynamic();
    if (q) {
      query = query.where(
        or(
          like(sapTables.name, `%${q}%`),
          like(sapTables.description, `%${q}%`)
        )
      );
    }
    const rows = await query;
    if (mod && mod !== "ALL") {
      return rows.filter((r) => (r.modules as string[])?.includes(mod));
    }
    return rows;
  });

export const getTablesForModule = createServerFn({ method: "GET" })
  .inputValidator((moduleId: string) => moduleId)
  .handler(async ({ data: moduleId }) => {
    const links = await db
      .select({ table: sapTables })
      .from(moduleTableLinks)
      .innerJoin(sapTables, eq(moduleTableLinks.tableId, sapTables.id))
      .where(eq(moduleTableLinks.moduleId, moduleId))
      .orderBy(asc(sapTables.name));
    return links.map((r) => r.table);
  });

export const getTablesForProcess = createServerFn({ method: "GET" })
  .inputValidator((processId: string) => processId)
  .handler(async ({ data: processId }) => {
    const links = await db
      .select({ table: sapTables })
      .from(processTableLinks)
      .innerJoin(sapTables, eq(processTableLinks.tableId, sapTables.id))
      .where(eq(processTableLinks.processId, processId))
      .orderBy(asc(sapTables.name));
    return links.map((r) => r.table);
  });

export const createSapTable = createServerFn({ method: "POST" })
  .inputValidator((data: {
    name: string;
    description?: string;
    longDesc?: string;
    tableType?: "transparent" | "pool" | "cluster" | "view";
    modules?: string[];
    fields?: Array<{ name: string; type: string; desc: string; key?: boolean }>;
    relatedTransactions?: string[];
    relatedTables?: string[];
  }) => data)
  .handler(async ({ data }) => {
    await requireAdmin();
    const id = randomUUID();
    await db.insert(sapTables).values({
      id,
      name: data.name.toUpperCase(),
      description: data.description,
      longDesc: data.longDesc,
      tableType: data.tableType,
      modules: data.modules ?? [],
      fields: data.fields ?? [],
      relatedTransactions: data.relatedTransactions ?? [],
      relatedTables: data.relatedTables ?? [],
    });
    return { id };
  });

export const updateSapTable = createServerFn({ method: "POST" })
  .inputValidator((data: {
    id: string;
    name?: string;
    description?: string;
    longDesc?: string;
    tableType?: "transparent" | "pool" | "cluster" | "view";
    modules?: string[];
    fields?: Array<{ name: string; type: string; desc: string; key?: boolean }>;
    relatedTransactions?: string[];
    relatedTables?: string[];
  }) => data)
  .handler(async ({ data: { id, ...fields } }) => {
    await requireAdmin();
    const update: Record<string, unknown> = {};
    if (fields.name !== undefined) update.name = fields.name.toUpperCase();
    if (fields.description !== undefined) update.description = fields.description;
    if (fields.longDesc !== undefined) update.longDesc = fields.longDesc;
    if (fields.tableType !== undefined) update.tableType = fields.tableType;
    if (fields.modules !== undefined) update.modules = fields.modules;
    if (fields.fields !== undefined) update.fields = fields.fields;
    if (fields.relatedTransactions !== undefined) update.relatedTransactions = fields.relatedTransactions;
    if (fields.relatedTables !== undefined) update.relatedTables = fields.relatedTables;
    await db.update(sapTables).set(update).where(eq(sapTables.id, id));
    return { ok: true };
  });

export const deleteSapTable = createServerFn({ method: "POST" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAdmin();
    await db.delete(sapTables).where(eq(sapTables.id, id));
    return { ok: true };
  });

export const setModuleTables = createServerFn({ method: "POST" })
  .inputValidator((data: { moduleId: string; tableIds: string[] }) => data)
  .handler(async ({ data }) => {
    await requireAdmin();
    await db.delete(moduleTableLinks).where(eq(moduleTableLinks.moduleId, data.moduleId));
    if (data.tableIds.length > 0) {
      await db.insert(moduleTableLinks).values(
        data.tableIds.map((tableId) => ({ moduleId: data.moduleId, tableId }))
      );
    }
    return { ok: true };
  });

export const setProcessTables = createServerFn({ method: "POST" })
  .inputValidator((data: { processId: string; tableIds: string[] }) => data)
  .handler(async ({ data }) => {
    await requireAdmin();
    await db.delete(processTableLinks).where(eq(processTableLinks.processId, data.processId));
    if (data.tableIds.length > 0) {
      await db.insert(processTableLinks).values(
        data.tableIds.map((tableId) => ({ processId: data.processId, tableId }))
      );
    }
    return { ok: true };
  });
