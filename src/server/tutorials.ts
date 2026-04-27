import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { eq, desc } from "drizzle-orm";
import { db } from "#/server/db";
import { tutorials } from "#/server/db/schema";
import { auth } from "#/server/auth";
import { randomUUID } from "crypto";

async function requireAuthor() {
  const request = getRequest();
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) throw new Error("Unauthorized");
  if (session.user.role !== "author" && session.user.role !== "admin")
    throw new Error("Forbidden");
  return session;
}

export const getPublishedTutorials = createServerFn({ method: "GET" }).handler(
  async () => {
    return db
      .select({
        id: tutorials.id,
        slug: tutorials.slug,
        title: tutorials.title,
        category: tutorials.category,
        createdAt: tutorials.createdAt,
      })
      .from(tutorials)
      .where(eq(tutorials.published, true))
      .orderBy(desc(tutorials.createdAt));
  }
);

export const getTutorial = createServerFn({ method: "GET" })
  .inputValidator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    const [row] = await db
      .select()
      .from(tutorials)
      .where(eq(tutorials.slug, slug))
      .limit(1);
    return row ?? null;
  });

export const getAuthorTutorials = createServerFn({ method: "GET" }).handler(
  async () => {
    const session = await requireAuthor();
    const rows =
      session.user.role === "admin"
        ? await db.select().from(tutorials).orderBy(desc(tutorials.createdAt))
        : await db
            .select()
            .from(tutorials)
            .where(eq(tutorials.authorId, session.user.id))
            .orderBy(desc(tutorials.createdAt));
    return rows;
  }
);

export const getAuthorTutorialFull = createServerFn({ method: "GET" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    const session = await requireAuthor();
    const [row] = await db
      .select()
      .from(tutorials)
      .where(eq(tutorials.id, id))
      .limit(1);
    if (!row) return null;
    if (row.authorId !== session.user.id && session.user.role !== "admin")
      throw new Error("Forbidden");
    return row;
  });

export const createTutorial = createServerFn({ method: "POST" })
  .inputValidator(
    (data: { slug: string; title: string; category?: string }) => data
  )
  .handler(async ({ data }) => {
    const session = await requireAuthor();
    const id = randomUUID();
    await db.insert(tutorials).values({
      id,
      slug: data.slug,
      title: data.title,
      category: data.category,
      authorId: session.user.id,
      published: false,
    });
    return { id };
  });

export const updateTutorial = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      id: string;
      slug?: string;
      title?: string;
      category?: string;
      contentMdx?: string;
      published?: boolean;
    }) => data
  )
  .handler(async ({ data: { id, ...fields } }) => {
    const session = await requireAuthor();
    const [row] = await db
      .select({ authorId: tutorials.authorId })
      .from(tutorials)
      .where(eq(tutorials.id, id))
      .limit(1);
    if (!row) throw new Error("Not found");
    if (row.authorId !== session.user.id && session.user.role !== "admin")
      throw new Error("Forbidden");
    await db.update(tutorials).set(fields).where(eq(tutorials.id, id));
    return { ok: true };
  });
