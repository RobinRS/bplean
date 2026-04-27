import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { eq, desc } from "drizzle-orm";
import { db } from "#/server/db";
import { blogPosts } from "#/server/db/schema";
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

export const getPublishedBlogPosts = createServerFn({ method: "GET" }).handler(
  async () => {
    return db
      .select({
        id: blogPosts.id,
        slug: blogPosts.slug,
        title: blogPosts.title,
        excerpt: blogPosts.excerpt,
        category: blogPosts.category,
        tags: blogPosts.tags,
        coverImageUrl: blogPosts.coverImageUrl,
        createdAt: blogPosts.createdAt,
      })
      .from(blogPosts)
      .where(eq(blogPosts.published, true))
      .orderBy(desc(blogPosts.createdAt));
  }
);

export const getBlogPost = createServerFn({ method: "GET" })
  .inputValidator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    const [row] = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.slug, slug))
      .limit(1);
    return row ?? null;
  });

export const getAuthorBlogPosts = createServerFn({ method: "GET" }).handler(
  async () => {
    const session = await requireAuthor();
    const rows =
      session.user.role === "admin"
        ? await db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt))
        : await db
            .select()
            .from(blogPosts)
            .where(eq(blogPosts.authorId, session.user.id))
            .orderBy(desc(blogPosts.createdAt));
    return rows;
  }
);

export const getAuthorBlogPostFull = createServerFn({ method: "GET" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    const session = await requireAuthor();
    const [row] = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.id, id))
      .limit(1);
    if (!row) return null;
    if (row.authorId !== session.user.id && session.user.role !== "admin")
      throw new Error("Forbidden");
    return row;
  });

export const createBlogPost = createServerFn({ method: "POST" })
  .inputValidator(
    (data: { slug: string; title: string; category?: string; excerpt?: string }) => data
  )
  .handler(async ({ data }) => {
    const session = await requireAuthor();
    const id = randomUUID();
    await db.insert(blogPosts).values({
      id,
      slug: data.slug,
      title: data.title,
      category: data.category,
      excerpt: data.excerpt,
      authorId: session.user.id,
      published: false,
    });
    return { id };
  });

export const updateBlogPost = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      id: string;
      slug?: string;
      title?: string;
      excerpt?: string;
      category?: string;
      tags?: string[];
      coverImageUrl?: string;
      contentMdx?: string;
      published?: boolean;
    }) => data
  )
  .handler(async ({ data: { id, ...fields } }) => {
    const session = await requireAuthor();
    const [row] = await db
      .select({ authorId: blogPosts.authorId })
      .from(blogPosts)
      .where(eq(blogPosts.id, id))
      .limit(1);
    if (!row) throw new Error("Not found");
    if (row.authorId !== session.user.id && session.user.role !== "admin")
      throw new Error("Forbidden");
    await db
      .update(blogPosts)
      .set({ ...fields, updatedAt: new Date() })
      .where(eq(blogPosts.id, id));
    return { ok: true };
  });

export const deleteBlogPost = createServerFn({ method: "POST" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    const session = await requireAuthor();
    const [row] = await db
      .select({ authorId: blogPosts.authorId })
      .from(blogPosts)
      .where(eq(blogPosts.id, id))
      .limit(1);
    if (!row) throw new Error("Not found");
    if (row.authorId !== session.user.id && session.user.role !== "admin")
      throw new Error("Forbidden");
    await db.delete(blogPosts).where(eq(blogPosts.id, id));
    return { ok: true };
  });
