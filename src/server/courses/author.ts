import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { eq, and, desc } from "drizzle-orm";
import { db } from "#/server/db";
import { courses, lessons } from "#/server/db/schema";
import { auth } from "#/server/auth";
import { randomUUID } from "crypto";

export const getAuthorCourses = createServerFn({ method: "GET" }).handler(
  async () => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw new Error("Forbidden");

    const rows = await db
      .select()
      .from(courses)
      .where(eq(courses.authorId, session.user.id))
      .orderBy(desc(courses.createdAt));

    return rows;
  }
);

export const getAuthorCourseFull = createServerFn({ method: "GET" })
  .inputValidator((courseId: string) => courseId)
  .handler(async ({ data: courseId }) => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw new Error("Forbidden");

    const [course] = await db
      .select()
      .from(courses)
      .where(
        and(
          eq(courses.id, courseId),
          session.user.role === "admin"
            ? undefined
            : eq(courses.authorId, session.user.id)
        )
      )
      .limit(1);

    if (!course) return null;

    const lessonList = await db
      .select()
      .from(lessons)
      .where(eq(lessons.courseId, courseId))
      .orderBy(lessons.order);

    return { ...course, lessons: lessonList };
  });

export const createCourse = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      slug: string;
      title: string;
      description?: string;
      excerpt?: string;
      level: "beginner" | "intermediate" | "advanced";
      moduleId?: string;
    }) => data
  )
  .handler(async ({ data }) => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw new Error("Forbidden");

    const id = randomUUID();
    await db.insert(courses).values({
      id,
      ...data,
      authorId: session.user.id,
      published: false,
    });

    return { id };
  });

export const updateCourse = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      id: string;
      slug?: string;
      title?: string;
      description?: string;
      excerpt?: string;
      level?: "beginner" | "intermediate" | "advanced";
      moduleId?: string;
      published?: boolean;
    }) => data
  )
  .handler(async ({ data: { id, ...fields } }) => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw new Error("Forbidden");

    const [existing] = await db
      .select({ authorId: courses.authorId })
      .from(courses)
      .where(eq(courses.id, id))
      .limit(1);

    if (!existing) throw new Error("Not found");
    if (
      existing.authorId !== session.user.id &&
      session.user.role !== "admin"
    ) {
      throw new Error("Forbidden");
    }

    await db
      .update(courses)
      .set({ ...fields, updatedAt: new Date() })
      .where(eq(courses.id, id));

    return { ok: true };
  });

export const createLesson = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      courseId: string;
      slug: string;
      title: string;
      contentMdx?: string;
      order: number;
      type: "text" | "video" | "interactive" | "exam" | "puzzle";
    }) => data
  )
  .handler(async ({ data }) => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw new Error("Forbidden");

    const [course] = await db
      .select({ authorId: courses.authorId })
      .from(courses)
      .where(eq(courses.id, data.courseId))
      .limit(1);

    if (!course) throw new Error("Course not found");
    if (course.authorId !== session.user.id && session.user.role !== "admin") {
      throw new Error("Forbidden");
    }

    const id = randomUUID();
    await db.insert(lessons).values({ id, ...data, published: false });

    return { id };
  });

export const updateLesson = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      id: string;
      slug?: string;
      title?: string;
      contentMdx?: string;
      processMdx?: string;
      explanationMdx?: string;
      implementationMdx?: string;
      testingMdx?: string;
      hintsMdx?: string;
      videoUrl?: string;
      examJson?: string;
      puzzleStarterCode?: string;
      order?: number;
      type?: "text" | "video" | "interactive" | "exam" | "puzzle";
      hasSeparateTesting?: boolean;
      published?: boolean;
    }) => data
  )
  .handler(async ({ data: { id, ...fields } }) => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw new Error("Forbidden");

    const [lesson] = await db
      .select({ courseId: lessons.courseId })
      .from(lessons)
      .where(eq(lessons.id, id))
      .limit(1);

    if (!lesson) throw new Error("Not found");

    const [course] = await db
      .select({ authorId: courses.authorId })
      .from(courses)
      .where(eq(courses.id, lesson.courseId))
      .limit(1);

    if (course?.authorId !== session.user.id && session.user.role !== "admin") {
      throw new Error("Forbidden");
    }

    await db.update(lessons).set(fields).where(eq(lessons.id, id));

    return { ok: true };
  });
