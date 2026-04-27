import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { db } from "#/server/db";
import { courses, projects, projectCategories, users } from "#/server/db/schema";

export const getSearchData = createServerFn({ method: "GET" }).handler(async () => {
  const [courseRows, projectRows] = await Promise.all([
    db
      .select({
        slug: courses.slug,
        title: courses.title,
        excerpt: courses.excerpt,
        authorName: users.name,
        level: courses.level,
      })
      .from(courses)
      .leftJoin(users, eq(courses.authorId, users.id))
      .where(eq(courses.published, true)),

    db
      .select({
        slug: projects.slug,
        title: projects.title,
        shortDescription: projects.shortDescription,
        categoryName: projectCategories.name,
      })
      .from(projects)
      .leftJoin(projectCategories, eq(projects.categoryId, projectCategories.id))
      .where(eq(projects.published, true)),
  ]);

  return { courses: courseRows, projects: projectRows };
});
