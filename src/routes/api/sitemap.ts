import { createFileRoute } from "@tanstack/react-router";
import { db } from "#/server/db";
import { courses, lessons, tutorials } from "#/server/db/schema";
import { and, eq } from "drizzle-orm";

const BASE = "https://bplean.com";

const STATIC = [
  "/",
  "/courses",
  "/tutorials",
  "/examples",
  "/docs",
  "/playground",
  "/projects",
  "/sponsors",
  "/about",
];

export const Route = createFileRoute("/api/sitemap")({
  server: {
    handlers: {
      GET: async () => {
        const [courseList, lessonList, tutorialList] = await Promise.all([
          db
            .select({ slug: courses.slug })
            .from(courses)
            .where(eq(courses.published, true)),
          db
            .select({ slug: lessons.slug, courseSlug: courses.slug })
            .from(lessons)
            .innerJoin(courses, eq(lessons.courseId, courses.id))
            .where(
              and(eq(lessons.published, true), eq(courses.published, true))
            ),
          db
            .select({ slug: tutorials.slug })
            .from(tutorials)
            .where(eq(tutorials.published, true)),
        ]);

        const urls = [
          ...STATIC.map((r) => BASE + r),
          ...courseList.map((c) => `${BASE}/courses/${c.slug}`),
          ...lessonList.map(
            (l) => `${BASE}/courses/${l.courseSlug}/lessons/${l.slug}`
          ),
          ...tutorialList.map((t) => `${BASE}/tutorials/${t.slug}`),
        ];

        const today = new Date().toISOString().slice(0, 10);
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}\n</urlset>`;

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
