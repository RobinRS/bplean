import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { eq, asc, inArray, like, or } from "drizzle-orm";
import { db } from "#/server/db";
import { tcodes, moduleTcodeLinks, modules, processTcodeLinks, moduleProcesses } from "#/server/db/schema";
import { auth } from "#/server/auth";
import { randomUUID } from "crypto";

async function requireAdmin() {
  const request = getRequest();
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) throw new Error("Unauthorized");
  if (session.user.role !== "admin") throw new Error("Forbidden");
}

export const getAllTcodes = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  return db.select().from(tcodes).orderBy(asc(tcodes.code));
});

export const getPublicTcodes = createServerFn({ method: "GET" }).handler(async () => {
  return db.select().from(tcodes).orderBy(asc(tcodes.code));
});

export const getTcode = createServerFn({ method: "GET" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAdmin();
    const [row] = await db.select().from(tcodes).where(eq(tcodes.id, id)).limit(1);
    return row ?? null;
  });

export const getTcodeByCode = createServerFn({ method: "GET" })
  .inputValidator((code: string) => code)
  .handler(async ({ data: code }) => {
    const [row] = await db.select().from(tcodes).where(eq(tcodes.code, code.toUpperCase())).limit(1);
    return row ?? null;
  });

export const searchPublicTcodes = createServerFn({ method: "GET" })
  .inputValidator((data: { q?: string; mod?: string }) => data)
  .handler(async ({ data: { q, mod } }) => {
    let query = db.select().from(tcodes).orderBy(asc(tcodes.code)).$dynamic();
    if (q) {
      query = query.where(
        or(
          like(tcodes.code, `%${q}%`),
          like(tcodes.description, `%${q}%`),
          like(tcodes.area, `%${q}%`)
        )
      );
    }
    const rows = await query;
    if (mod && mod !== "ALL") {
      return rows.filter((r) => (r.modules as string[])?.includes(mod));
    }
    return rows;
  });

export const getTcodesForModule = createServerFn({ method: "GET" })
  .inputValidator((moduleId: string) => moduleId)
  .handler(async ({ data: moduleId }) => {
    const links = await db
      .select({ tcode: tcodes })
      .from(moduleTcodeLinks)
      .innerJoin(tcodes, eq(moduleTcodeLinks.tcodeId, tcodes.id))
      .where(eq(moduleTcodeLinks.moduleId, moduleId))
      .orderBy(asc(tcodes.code));
    return links.map((r) => r.tcode);
  });

export const getTcodesForProcess = createServerFn({ method: "GET" })
  .inputValidator((processId: string) => processId)
  .handler(async ({ data: processId }) => {
    const links = await db
      .select({ tcode: tcodes })
      .from(processTcodeLinks)
      .innerJoin(tcodes, eq(processTcodeLinks.tcodeId, tcodes.id))
      .where(eq(processTcodeLinks.processId, processId))
      .orderBy(asc(tcodes.code));
    return links.map((r) => r.tcode);
  });

export const createTcode = createServerFn({ method: "POST" })
  .inputValidator((data: {
    code: string;
    description?: string;
    longDesc?: string;
    area?: string;
    type?: "create" | "change" | "display" | "report" | "execute" | "config";
    modules?: string[];
    relatedTables?: string[];
    relatedTransactions?: string[];
  }) => data)
  .handler(async ({ data }) => {
    await requireAdmin();
    const id = randomUUID();
    await db.insert(tcodes).values({
      id,
      code: data.code.toUpperCase(),
      description: data.description,
      longDesc: data.longDesc,
      area: data.area,
      type: data.type,
      modules: data.modules ?? [],
      relatedTables: data.relatedTables ?? [],
      relatedTransactions: data.relatedTransactions ?? [],
    });
    return { id };
  });

export const updateTcode = createServerFn({ method: "POST" })
  .inputValidator((data: {
    id: string;
    code?: string;
    description?: string;
    longDesc?: string;
    area?: string;
    type?: "create" | "change" | "display" | "report" | "execute" | "config";
    modules?: string[];
    relatedTables?: string[];
    relatedTransactions?: string[];
  }) => data)
  .handler(async ({ data: { id, ...fields } }) => {
    await requireAdmin();
    const update: Record<string, unknown> = {};
    if (fields.code !== undefined) update.code = fields.code.toUpperCase();
    if (fields.description !== undefined) update.description = fields.description;
    if (fields.longDesc !== undefined) update.longDesc = fields.longDesc;
    if (fields.area !== undefined) update.area = fields.area;
    if (fields.type !== undefined) update.type = fields.type;
    if (fields.modules !== undefined) update.modules = fields.modules;
    if (fields.relatedTables !== undefined) update.relatedTables = fields.relatedTables;
    if (fields.relatedTransactions !== undefined) update.relatedTransactions = fields.relatedTransactions;
    await db.update(tcodes).set(update).where(eq(tcodes.id, id));
    return { ok: true };
  });

export const deleteTcode = createServerFn({ method: "POST" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAdmin();
    await db.delete(tcodes).where(eq(tcodes.id, id));
    return { ok: true };
  });

export const setModuleTcodes = createServerFn({ method: "POST" })
  .inputValidator((data: { moduleId: string; tcodeIds: string[] }) => data)
  .handler(async ({ data }) => {
    await requireAdmin();
    await db.delete(moduleTcodeLinks).where(eq(moduleTcodeLinks.moduleId, data.moduleId));
    if (data.tcodeIds.length > 0) {
      await db.insert(moduleTcodeLinks).values(
        data.tcodeIds.map((tcodeId) => ({ moduleId: data.moduleId, tcodeId }))
      );
    }
    return { ok: true };
  });

export const setProcessTcodes = createServerFn({ method: "POST" })
  .inputValidator((data: { processId: string; tcodeIds: string[] }) => data)
  .handler(async ({ data }) => {
    await requireAdmin();
    await db.delete(processTcodeLinks).where(eq(processTcodeLinks.processId, data.processId));
    if (data.tcodeIds.length > 0) {
      await db.insert(processTcodeLinks).values(
        data.tcodeIds.map((tcodeId) => ({ processId: data.processId, tcodeId }))
      );
    }
    return { ok: true };
  });
