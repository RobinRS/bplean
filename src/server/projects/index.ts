import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { eq, and, desc, like, or, inArray } from "drizzle-orm";
import { db } from "#/server/db";
import {
  projects,
  projectImages,
  projectCategories,
  authorPaymentInfo,
  users,
} from "#/server/db/schema";
import { auth } from "#/server/auth";
import { randomUUID } from "crypto";

// ── Queries ───────────────────────────────────────────────────────────────────

export const getProjectCategories = createServerFn({ method: "GET" }).handler(
  async () => {
    return db
      .select()
      .from(projectCategories)
      .orderBy(projectCategories.name);
  }
);

export const getProjects = createServerFn({ method: "GET" })
  .inputValidator(
    (data: { search?: string; category?: string }) => data
  )
  .handler(async ({ data }) => {
    const rows = await db
      .select({
        id: projects.id,
        slug: projects.slug,
        title: projects.title,
        shortDescription: projects.shortDescription,
        githubRepo: projects.githubRepo,
        pricingCents: projects.pricingCents,
        authorId: projects.authorId,
        authorName: users.name,
        categoryId: projects.categoryId,
        categoryName: projectCategories.name,
        categorySlug: projectCategories.slug,
        published: projects.published,
        createdAt: projects.createdAt,
      })
      .from(projects)
      .leftJoin(users, eq(projects.authorId, users.id))
      .leftJoin(
        projectCategories,
        eq(projects.categoryId, projectCategories.id)
      )
      .where(
        and(
          eq(projects.published, true),
          data.category
            ? eq(projectCategories.slug, data.category)
            : undefined,
          data.search
            ? or(
                like(projects.title, `%${data.search}%`),
                like(projects.shortDescription, `%${data.search}%`)
              )
            : undefined
        )
      )
      .orderBy(desc(projects.createdAt));

    const projectIds = rows.map((r) => r.id);
    const images =
      projectIds.length > 0
        ? await db
            .select()
            .from(projectImages)
            .where(inArray(projectImages.projectId, projectIds))
            .orderBy(projectImages.order)
        : [];

    const imageMap = new Map<string, string>();
    for (const img of images) {
      if (!imageMap.has(img.projectId)) imageMap.set(img.projectId, img.url);
    }

    return rows.map((r) => ({
      ...r,
      thumbnail: imageMap.get(r.id) ?? null,
    }));
  });

export const getProject = createServerFn({ method: "GET" })
  .inputValidator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    const [project] = await db
      .select({
        id: projects.id,
        slug: projects.slug,
        title: projects.title,
        shortDescription: projects.shortDescription,
        githubRepo: projects.githubRepo,
        downloadUrl: projects.downloadUrl,
        readmeUrl: projects.readmeUrl,
        pricingCents: projects.pricingCents,
        authorId: projects.authorId,
        authorName: users.name,
        categoryId: projects.categoryId,
        categoryName: projectCategories.name,
        published: projects.published,
        createdAt: projects.createdAt,
      })
      .from(projects)
      .leftJoin(users, eq(projects.authorId, users.id))
      .leftJoin(
        projectCategories,
        eq(projects.categoryId, projectCategories.id)
      )
      .where(
        and(eq(projects.slug, slug), eq(projects.published, true))
      )
      .limit(1);

    if (!project) return null;

    const images = await db
      .select()
      .from(projectImages)
      .where(eq(projectImages.projectId, project.id))
      .orderBy(projectImages.order);

    let readmeContent: string | null = null;
    if (project.readmeUrl) {
      try {
        const res = await fetch(project.readmeUrl);
        if (res.ok) readmeContent = await res.text();
      } catch {}
    }

    let paymentInfo: { legalName: string; iban: string } | null = null;
    if (project.authorId) {
      const [info] = await db
        .select({
          legalName: authorPaymentInfo.legalName,
          iban: authorPaymentInfo.iban,
        })
        .from(authorPaymentInfo)
        .where(eq(authorPaymentInfo.userId, project.authorId))
        .limit(1);
      paymentInfo = info ?? null;
    }

    return { ...project, images, readmeContent, paymentInfo };
  });

// ── Author/admin queries ──────────────────────────────────────────────────────

export const getAuthorProjects = createServerFn({ method: "GET" }).handler(
  async () => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw new Error("Forbidden");

    return db
      .select({
        id: projects.id,
        slug: projects.slug,
        title: projects.title,
        pricingCents: projects.pricingCents,
        published: projects.published,
        createdAt: projects.createdAt,
      })
      .from(projects)
      .where(
        session.user.role === "admin"
          ? undefined
          : eq(projects.authorId, session.user.id)
      )
      .orderBy(desc(projects.createdAt));
  }
);

export const getAuthorProjectFull = createServerFn({ method: "GET" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw new Error("Forbidden");

    const [project] = await db
      .select()
      .from(projects)
      .where(
        and(
          eq(projects.id, id),
          session.user.role === "admin"
            ? undefined
            : eq(projects.authorId, session.user.id)
        )
      )
      .limit(1);

    if (!project) return null;

    const images = await db
      .select()
      .from(projectImages)
      .where(eq(projectImages.projectId, id))
      .orderBy(projectImages.order);

    return { ...project, images };
  });

export const getAuthorPaymentInfo = createServerFn({ method: "GET" }).handler(
  async () => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");

    const [info] = await db
      .select()
      .from(authorPaymentInfo)
      .where(eq(authorPaymentInfo.userId, session.user.id))
      .limit(1);

    return info ?? null;
  }
);

// ── Mutations ─────────────────────────────────────────────────────────────────

export const createProject = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      title: string;
      slug: string;
      shortDescription?: string;
      githubRepo: string;
      downloadUrl?: string;
      readmeUrl?: string;
      pricingCents: number;
      categoryId?: string;
      published: boolean;
    }) => data
  )
  .handler(async ({ data }) => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw new Error("Forbidden");

    const id = randomUUID();
    await db.insert(projects).values({
      id,
      slug: data.slug,
      title: data.title,
      shortDescription: data.shortDescription,
      githubRepo: data.githubRepo,
      downloadUrl: data.downloadUrl,
      readmeUrl: data.readmeUrl,
      pricingCents: data.pricingCents,
      authorId: session.user.id,
      categoryId: data.categoryId || null,
      published: data.published,
    });

    return { id };
  });

export const updateProject = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      id: string;
      title: string;
      slug: string;
      shortDescription?: string;
      githubRepo: string;
      downloadUrl?: string;
      readmeUrl?: string;
      pricingCents: number;
      categoryId?: string;
      published: boolean;
    }) => data
  )
  .handler(async ({ data }) => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw new Error("Forbidden");

    await db
      .update(projects)
      .set({
        title: data.title,
        slug: data.slug,
        shortDescription: data.shortDescription,
        githubRepo: data.githubRepo,
        downloadUrl: data.downloadUrl,
        readmeUrl: data.readmeUrl,
        pricingCents: data.pricingCents,
        categoryId: data.categoryId || null,
        published: data.published,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(projects.id, data.id),
          session.user.role === "admin"
            ? undefined
            : eq(projects.authorId, session.user.id)
        )
      );

    return { ok: true };
  });

export const addProjectImage = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      projectId: string;
      url: string;
      caption?: string;
      order: number;
    }) => data
  )
  .handler(async ({ data }) => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw new Error("Forbidden");

    const id = randomUUID();
    await db.insert(projectImages).values({ id, ...data });
    return { id };
  });

export const removeProjectImage = createServerFn({ method: "POST" })
  .inputValidator((imageId: string) => imageId)
  .handler(async ({ data: imageId }) => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw new Error("Forbidden");

    await db
      .delete(projectImages)
      .where(eq(projectImages.id, imageId));

    return { ok: true };
  });

export const upsertAuthorPaymentInfo = createServerFn({ method: "POST" })
  .inputValidator((data: { legalName: string; iban: string }) => data)
  .handler(async ({ data }) => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");

    const [existing] = await db
      .select({ id: authorPaymentInfo.id })
      .from(authorPaymentInfo)
      .where(eq(authorPaymentInfo.userId, session.user.id))
      .limit(1);

    if (existing) {
      await db
        .update(authorPaymentInfo)
        .set({
          legalName: data.legalName,
          iban: data.iban,
          updatedAt: new Date(),
        })
        .where(eq(authorPaymentInfo.userId, session.user.id));
    } else {
      await db.insert(authorPaymentInfo).values({
        id: randomUUID(),
        userId: session.user.id,
        legalName: data.legalName,
        iban: data.iban,
      });
    }

    return { ok: true };
  });
