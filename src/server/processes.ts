import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { eq, asc } from "drizzle-orm";
import { db } from "#/server/db";
import {
  moduleProcesses,
  processSteps,
  moduleProcessLinks,
} from "#/server/db/schema";
import { auth } from "#/server/auth";
import { randomUUID } from "crypto";

async function requireAdmin() {
  const request = getRequest();
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) throw new Error("Unauthorized");
  if (session.user.role !== "admin") throw new Error("Forbidden");
}

export type ProcessWithSteps = {
  id: string;
  title: string;
  abbr: string | null;
  createdAt: Date;
  steps: Array<{ id: string; tcodeCode: string; label: string; stepOrder: number }>;
};

export const getAllProcesses = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const procs = await db.select().from(moduleProcesses).orderBy(asc(moduleProcesses.title));
  const steps = await db.select().from(processSteps).orderBy(asc(processSteps.stepOrder));
  return procs.map((p) => ({
    ...p,
    steps: steps.filter((s) => s.processId === p.id),
  })) as ProcessWithSteps[];
});

export const getProcessesForModule = createServerFn({ method: "GET" })
  .inputValidator((moduleId: string) => moduleId)
  .handler(async ({ data: moduleId }) => {
    const links = await db
      .select({ process: moduleProcesses })
      .from(moduleProcessLinks)
      .innerJoin(moduleProcesses, eq(moduleProcessLinks.processId, moduleProcesses.id))
      .where(eq(moduleProcessLinks.moduleId, moduleId))
      .orderBy(asc(moduleProcesses.title));
    const procs = links.map((r) => r.process);
    if (procs.length === 0) return [];
    const steps = await db
      .select()
      .from(processSteps)
      .orderBy(asc(processSteps.stepOrder));
    return procs.map((p) => ({
      ...p,
      steps: steps.filter((s) => s.processId === p.id),
    })) as ProcessWithSteps[];
  });

export const getProcess = createServerFn({ method: "GET" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAdmin();
    const [proc] = await db.select().from(moduleProcesses).where(eq(moduleProcesses.id, id)).limit(1);
    if (!proc) return null;
    const steps = await db
      .select()
      .from(processSteps)
      .where(eq(processSteps.processId, id))
      .orderBy(asc(processSteps.stepOrder));
    return { ...proc, steps } as ProcessWithSteps;
  });

export const createProcess = createServerFn({ method: "POST" })
  .inputValidator((data: {
    title: string;
    abbr?: string;
    steps: Array<{ tcodeCode: string; label: string; stepOrder: number }>;
  }) => data)
  .handler(async ({ data }) => {
    await requireAdmin();
    const id = randomUUID();
    await db.insert(moduleProcesses).values({ id, title: data.title, abbr: data.abbr });
    if (data.steps.length > 0) {
      await db.insert(processSteps).values(
        data.steps.map((s) => ({ id: randomUUID(), processId: id, ...s }))
      );
    }
    return { id };
  });

export const updateProcess = createServerFn({ method: "POST" })
  .inputValidator((data: {
    id: string;
    title?: string;
    abbr?: string;
    steps?: Array<{ tcodeCode: string; label: string; stepOrder: number }>;
  }) => data)
  .handler(async ({ data: { id, steps, ...fields } }) => {
    await requireAdmin();
    if (Object.keys(fields).length > 0) {
      await db.update(moduleProcesses).set(fields).where(eq(moduleProcesses.id, id));
    }
    if (steps !== undefined) {
      await db.delete(processSteps).where(eq(processSteps.processId, id));
      if (steps.length > 0) {
        await db.insert(processSteps).values(
          steps.map((s) => ({ id: randomUUID(), processId: id, ...s }))
        );
      }
    }
    return { ok: true };
  });

export const deleteProcess = createServerFn({ method: "POST" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAdmin();
    await db.delete(moduleProcesses).where(eq(moduleProcesses.id, id));
    return { ok: true };
  });

export const setModuleProcesses = createServerFn({ method: "POST" })
  .inputValidator((data: { moduleId: string; processIds: string[] }) => data)
  .handler(async ({ data }) => {
    await requireAdmin();
    await db.delete(moduleProcessLinks).where(eq(moduleProcessLinks.moduleId, data.moduleId));
    if (data.processIds.length > 0) {
      await db.insert(moduleProcessLinks).values(
        data.processIds.map((processId) => ({ moduleId: data.moduleId, processId }))
      );
    }
    return { ok: true };
  });
