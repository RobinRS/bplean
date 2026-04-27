import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { eq, and, desc } from "drizzle-orm";
import { db } from "#/server/db";
import {
  courses,
  lessons,
  userEnrollments,
  userProgress,
  users,
} from "#/server/db/schema";
import { auth } from "#/server/auth";

// ── Queries ───────────────────────────────────────────────────────────────────

export const getCourses = createServerFn({ method: "GET" }).handler(
  async () => {
    const rows = await db
      .select({
        id: courses.id,
        slug: courses.slug,
        title: courses.title,
        excerpt: courses.excerpt,
        thumbnail: courses.thumbnail,
        level: courses.level,
        moduleId: courses.moduleId,
        authorId: courses.authorId,
        authorName: users.name,
        published: courses.published,
        createdAt: courses.createdAt,
      })
      .from(courses)
      .leftJoin(users, eq(courses.authorId, users.id))
      .where(eq(courses.published, true))
      .orderBy(desc(courses.createdAt));

    return rows;
  }
);

export const getCourse = createServerFn({ method: "GET" })
  .inputValidator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    const [course] = await db
      .select({
        id: courses.id,
        slug: courses.slug,
        title: courses.title,
        description: courses.description,
        excerpt: courses.excerpt,
        thumbnail: courses.thumbnail,
        level: courses.level,
        moduleId: courses.moduleId,
        authorId: courses.authorId,
        authorName: users.name,
        published: courses.published,
        createdAt: courses.createdAt,
      })
      .from(courses)
      .leftJoin(users, eq(courses.authorId, users.id))
      .where(eq(courses.slug, slug))
      .limit(1);

    if (!course) return null;

    const lessonList = await db
      .select({
        id: lessons.id,
        slug: lessons.slug,
        title: lessons.title,
        excerpt: lessons.excerpt,
        order: lessons.order,
        type: lessons.type,
        published: lessons.published,
      })
      .from(lessons)
      .where(and(eq(lessons.courseId, course.id), eq(lessons.published, true)))
      .orderBy(lessons.order);

    return { ...course, lessons: lessonList };
  });

export const getLesson = createServerFn({ method: "GET" })
  .inputValidator((data: { courseSlug: string; lessonSlug: string }) => data)
  .handler(async ({ data }) => {
    const [course] = await db
      .select({ id: courses.id, slug: courses.slug, title: courses.title })
      .from(courses)
      .where(eq(courses.slug, data.courseSlug))
      .limit(1);

    if (!course) return null;

    const [lesson] = await db
      .select({
        id: lessons.id,
        courseId: lessons.courseId,
        slug: lessons.slug,
        title: lessons.title,
        contentMdx: lessons.contentMdx,
        processMdx: lessons.processMdx,
        explanationMdx: lessons.explanationMdx,
        implementationMdx: lessons.implementationMdx,
        testingMdx: lessons.testingMdx,
        hintsMdx: lessons.hintsMdx,
        videoUrl: lessons.videoUrl,
        examJson: lessons.examJson,
        puzzleStarterCode: lessons.puzzleStarterCode,
        order: lessons.order,
        type: lessons.type,
        hasSeparateTesting: lessons.hasSeparateTesting,
        published: lessons.published,
        createdAt: lessons.createdAt,
      })
      .from(lessons)
      .where(
        and(eq(lessons.courseId, course.id), eq(lessons.slug, data.lessonSlug))
      )
      .limit(1);

    if (!lesson) return null;

    const allLessons = await db
      .select({
        id: lessons.id,
        slug: lessons.slug,
        title: lessons.title,
        order: lessons.order,
        type: lessons.type,
        published: lessons.published,
      })
      .from(lessons)
      .where(and(eq(lessons.courseId, course.id), eq(lessons.published, true)))
      .orderBy(lessons.order);

    return { course, lesson, allLessons };
  });

export const getUserProgress = createServerFn({ method: "GET" })
  .inputValidator((courseId: string) => courseId)
  .handler(async ({ data: courseId }) => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return [];

    const progress = await db
      .select({ lessonId: userProgress.lessonId })
      .from(userProgress)
      .innerJoin(lessons, eq(userProgress.lessonId, lessons.id))
      .where(
        and(
          eq(userProgress.userId, session.user.id),
          eq(lessons.courseId, courseId)
        )
      );

    return progress.map((p) => p.lessonId);
  });

export const getEnrollment = createServerFn({ method: "GET" })
  .inputValidator((courseId: string) => courseId)
  .handler(async ({ data: courseId }) => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return false;

    const [row] = await db
      .select()
      .from(userEnrollments)
      .where(
        and(
          eq(userEnrollments.userId, session.user.id),
          eq(userEnrollments.courseId, courseId)
        )
      )
      .limit(1);

    return !!row;
  });

export const getEnrolledCourses = createServerFn({ method: "GET" }).handler(
  async () => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return [];

    const rows = await db
      .select({
        id: courses.id,
        slug: courses.slug,
        title: courses.title,
        excerpt: courses.excerpt,
        thumbnail: courses.thumbnail,
        level: courses.level,
        authorName: users.name,
        enrolledAt: userEnrollments.enrolledAt,
      })
      .from(userEnrollments)
      .innerJoin(courses, eq(userEnrollments.courseId, courses.id))
      .leftJoin(users, eq(courses.authorId, users.id))
      .where(eq(userEnrollments.userId, session.user.id))
      .orderBy(desc(userEnrollments.enrolledAt));

    return rows;
  }
);

// ── Mutations ─────────────────────────────────────────────────────────────────

export const enrollInCourse = createServerFn({ method: "POST" })
  .inputValidator((courseId: string) => courseId)
  .handler(async ({ data: courseId }) => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");

    await db
      .insert(userEnrollments)
      .values({ userId: session.user.id, courseId })
      .onConflictDoNothing();

    return { ok: true };
  });

export const markLessonComplete = createServerFn({ method: "POST" })
  .inputValidator((lessonId: string) => lessonId)
  .handler(async ({ data: lessonId }) => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");

    await db
      .insert(userProgress)
      .values({ userId: session.user.id, lessonId })
      .onConflictDoNothing();

    return { ok: true };
  });
