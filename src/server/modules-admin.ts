import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { eq, asc } from "drizzle-orm";
import { db } from "#/server/db";
import {
  modules,
  tcodes,
  sapTables,
  moduleProcesses,
  processSteps,
  moduleTcodeLinks,
  moduleTableLinks,
  moduleProcessLinks,
} from "#/server/db/schema";
import { auth } from "#/server/auth";
import { randomUUID } from "crypto";

async function requireAdmin() {
  const request = getRequest();
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) throw new Error("Unauthorized");
  if (session.user.role !== "admin") throw new Error("Forbidden");
  return session;
}

export const getAdminModules = createServerFn({ method: "GET" }).handler(
  async () => {
    await requireAdmin();
    return db.select().from(modules).orderBy(asc(modules.sortOrder), asc(modules.title));
  }
);

export const getPublishedModules = createServerFn({ method: "GET" }).handler(
  async () => {
    return db
      .select()
      .from(modules)
      .where(eq(modules.published, true))
      .orderBy(asc(modules.sortOrder), asc(modules.title));
  }
);

export const getAdminModule = createServerFn({ method: "GET" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAdmin();
    const [row] = await db.select().from(modules).where(eq(modules.id, id)).limit(1);
    return row ?? null;
  });

export const getPublicModule = createServerFn({ method: "GET" })
  .inputValidator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    // Try by slug first, fall back to id for backwards compat
    const bySlug = await db.select().from(modules).where(eq(modules.slug, slug)).limit(1);
    if (bySlug.length > 0) return bySlug[0];
    const [row] = await db.select().from(modules).where(eq(modules.id, slug)).limit(1);
    return row ?? null;
  });

export const getPublicModuleRichData = createServerFn({ method: "GET" })
  .inputValidator((moduleId: string) => moduleId)
  .handler(async ({ data: id }) => {
    const [tcodeRows, tableRows, procLinks] = await Promise.all([
      db
        .select({ tcode: tcodes })
        .from(moduleTcodeLinks)
        .innerJoin(tcodes, eq(moduleTcodeLinks.tcodeId, tcodes.id))
        .where(eq(moduleTcodeLinks.moduleId, id))
        .orderBy(asc(tcodes.code)),
      db
        .select({ table: sapTables })
        .from(moduleTableLinks)
        .innerJoin(sapTables, eq(moduleTableLinks.tableId, sapTables.id))
        .where(eq(moduleTableLinks.moduleId, id))
        .orderBy(asc(sapTables.name)),
      db
        .select({ process: moduleProcesses })
        .from(moduleProcessLinks)
        .innerJoin(moduleProcesses, eq(moduleProcessLinks.processId, moduleProcesses.id))
        .where(eq(moduleProcessLinks.moduleId, id))
        .orderBy(asc(moduleProcesses.title)),
    ]);

    const procs = procLinks.map((r) => r.process);
    let processesWithSteps: Array<{ id: string; title: string; abbr: string | null; steps: Array<{ id: string; tcodeCode: string; label: string; stepOrder: number }> }> = [];
    if (procs.length > 0) {
      const allSteps = await db
        .select()
        .from(processSteps)
        .orderBy(asc(processSteps.stepOrder));
      processesWithSteps = procs.map((p) => ({
        ...p,
        steps: allSteps.filter((s) => s.processId === p.id),
      }));
    }

    return {
      tcodes: tcodeRows.map((r) => r.tcode),
      tables: tableRows.map((r) => r.table),
      processes: processesWithSteps,
    };
  });

export const createModule = createServerFn({ method: "POST" })
  .inputValidator(
    (data: { slug: string; title: string; abbr?: string; description?: string; category?: string }) => data
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    const id = randomUUID();
    await db.insert(modules).values({
      id,
      slug: data.slug,
      title: data.title,
      abbr: data.abbr,
      description: data.description,
      category: data.category,
      published: false,
    });
    return { id };
  });

export const getPublishedModulesWithTcodes = createServerFn({ method: "GET" }).handler(
  async () => {
    const mods = await db
      .select()
      .from(modules)
      .where(eq(modules.published, true))
      .orderBy(asc(modules.sortOrder), asc(modules.title));

    if (mods.length === 0) return [];

    const links = await db
      .select({ moduleId: moduleTcodeLinks.moduleId, code: tcodes.code })
      .from(moduleTcodeLinks)
      .innerJoin(tcodes, eq(moduleTcodeLinks.tcodeId, tcodes.id));

    const tcodesByModule = new Map<string, string[]>();
    for (const link of links) {
      const arr = tcodesByModule.get(link.moduleId) ?? [];
      arr.push(link.code);
      tcodesByModule.set(link.moduleId, arr);
    }

    return mods.map((m) => ({
      ...m,
      tcodes: tcodesByModule.get(m.id) ?? [],
    }));
  }
);

export const updateModule = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      id: string;
      slug?: string;
      title?: string;
      abbr?: string;
      description?: string;
      longDescription?: string | null;
      topics?: string[] | null;
      icon?: string;
      color?: string;
      border?: string;
      abbrColor?: string;
      bg?: string;
      docBook?: string | null;
      docSlug?: string | null;
      category?: string;
      sortOrder?: number;
      published?: boolean;
    }) => data
  )
  .handler(async ({ data: { id, ...fields } }) => {
    await requireAdmin();
    await db
      .update(modules)
      .set({ ...fields, updatedAt: new Date() })
      .where(eq(modules.id, id));
    return { ok: true };
  });

export const deleteModule = createServerFn({ method: "POST" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAdmin();
    await db.delete(modules).where(eq(modules.id, id));
    return { ok: true };
  });
