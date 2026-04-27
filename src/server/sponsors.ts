import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { eq, desc } from "drizzle-orm";
import { db } from "#/server/db";
import { sponsors } from "#/server/db/schema";
import { auth } from "#/server/auth";
import { randomUUID } from "crypto";

type Tier = "bronze" | "silver" | "gold" | "platinum";

async function requireAdmin() {
  const request = getRequest();
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session || session.user.role !== "admin") throw new Error("Forbidden");
}

export const getActiveSponsors = createServerFn({ method: "GET" }).handler(() =>
  db
    .select()
    .from(sponsors)
    .where(eq(sponsors.active, true))
    .orderBy(sponsors.createdAt)
);

export const getAllSponsors = createServerFn({ method: "GET" }).handler(
  async () => {
    await requireAdmin();
    return db.select().from(sponsors).orderBy(desc(sponsors.createdAt));
  }
);

export const createSponsor = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      company: string;
      tier: Tier;
      logoUrl?: string;
      websiteUrl?: string;
      active?: boolean;
    }) => data
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    const id = randomUUID();
    await db.insert(sponsors).values({
      id,
      company: data.company,
      tier: data.tier,
      logoUrl: data.logoUrl,
      websiteUrl: data.websiteUrl,
      active: data.active ?? true,
    });
    return { id };
  });

export const updateSponsor = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      id: string;
      company?: string;
      tier?: Tier;
      logoUrl?: string;
      websiteUrl?: string;
      active?: boolean;
    }) => data
  )
  .handler(async ({ data: { id, ...fields } }) => {
    await requireAdmin();
    await db.update(sponsors).set(fields).where(eq(sponsors.id, id));
    return { ok: true };
  });

export const deleteSponsor = createServerFn({ method: "POST" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAdmin();
    await db.delete(sponsors).where(eq(sponsors.id, id));
    return { ok: true };
  });
