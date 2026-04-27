import {
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// ── Users ────────────────────────────────────────────────────────────────────

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  emailVerified: integer("email_verified", { mode: "boolean" })
    .notNull()
    .default(false),
  avatarUrl: text("avatar_url"),
  role: text("role", { enum: ["user", "author", "admin"] })
    .notNull()
    .default("user"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ── better-auth managed tables ────────────────────────────────────────────────

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const accounts = sqliteTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    accessTokenExpiresAt: integer("access_token_expires_at", {
      mode: "timestamp",
    }),
    refreshTokenExpiresAt: integer("refresh_token_expires_at", {
      mode: "timestamp",
    }),
    scope: text("scope"),
    idToken: text("id_token"),
    password: text("password"),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
    updatedAt: integer("updated_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => [uniqueIndex("accounts_provider_account_idx").on(t.providerId, t.accountId)]
);

export const verifications = sqliteTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ── Courses ───────────────────────────────────────────────────────────────────

export const courses = sqliteTable("courses", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  excerpt: text("excerpt"),
  thumbnail: text("thumbnail"),
  level: text("level", { enum: ["beginner", "intermediate", "advanced"] })
    .notNull()
    .default("beginner"),
  moduleId: text("module_id"),
  authorId: text("author_id").references(() => users.id, {
    onDelete: "set null",
  }),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const lessons = sqliteTable("lessons", {
  id: text("id").primaryKey(),
  courseId: text("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  slug: text("slug").notNull(),
  title: text("title").notNull(),
  excerpt: text("excerpt"),
  contentMdx: text("content_mdx"),
  processMdx: text("process_mdx"),
  explanationMdx: text("explanation_mdx"),
  implementationMdx: text("implementation_mdx"),
  testingMdx: text("testing_mdx"),
  hintsMdx: text("hints_mdx"),
  videoUrl: text("video_url"),
  examJson: text("exam_json"),
  puzzleStarterCode: text("puzzle_starter_code"),
  order: integer("order").notNull().default(0),
  type: text("type", {
    enum: ["text", "video", "interactive", "exam", "puzzle"],
  })
    .notNull()
    .default("text"),
  hasSeparateTesting: integer("has_separate_testing", { mode: "boolean" })
    .notNull()
    .default(false),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const userProgress = sqliteTable(
  "user_progress",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    completedAt: integer("completed_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => [uniqueIndex("user_progress_pk").on(t.userId, t.lessonId)]
);

export const userEnrollments = sqliteTable(
  "user_enrollments",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    enrolledAt: integer("enrolled_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => [uniqueIndex("user_enrollments_pk").on(t.userId, t.courseId)]
);

// ── Tutorials ─────────────────────────────────────────────────────────────────

export const tutorials = sqliteTable("tutorials", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  contentMdx: text("content_mdx"),
  category: text("category"),
  authorId: text("author_id").references(() => users.id, {
    onDelete: "set null",
  }),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ── Docs ──────────────────────────────────────────────────────────────────────

export const docModules = sqliteTable("doc_modules", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  priority: integer("priority").notNull().default(0),
  icon: text("icon"),
});

export const docPages = sqliteTable("doc_pages", {
  id: text("id").primaryKey(),
  moduleId: text("module_id")
    .notNull()
    .references(() => docModules.id, { onDelete: "cascade" }),
  slug: text("slug").notNull(),
  title: text("title").notNull(),
  contentMdx: text("content_mdx"),
  order: integer("order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ── Examples ──────────────────────────────────────────────────────────────────

export const examples = sqliteTable("examples", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  code: text("code").notNull(),
  category: text("category", {
    enum: [
      "basics",
      "database",
      "oop",
      "amdp-hana",
      "alv",
      "enhancements",
      "bapis",
      "forms",
      "fiori-rap",
    ],
  }).notNull(),
  tags: text("tags", { mode: "json" }).$type<string[]>().default([]),
  authorId: text("author_id").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ── Projects ──────────────────────────────────────────────────────────────────

export const projectCategories = sqliteTable("project_categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
});

export const projects = sqliteTable("projects", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  shortDescription: text("short_description"),
  githubRepo: text("github_repo").notNull(),
  downloadUrl: text("download_url"),
  readmeUrl: text("readme_url"),
  pricingCents: integer("pricing_cents").notNull().default(0),
  authorId: text("author_id").references(() => users.id, { onDelete: "set null" }),
  categoryId: text("category_id").references(() => projectCategories.id, {
    onDelete: "set null",
  }),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const projectImages = sqliteTable("project_images", {
  id: text("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  caption: text("caption"),
  order: integer("order").notNull().default(0),
});

export const authorPaymentInfo = sqliteTable("author_payment_info", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  legalName: text("legal_name").notNull(),
  iban: text("iban").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ── Modules ───────────────────────────────────────────────────────────────────

export const modules = sqliteTable("modules", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  abbr: text("abbr"),
  description: text("description"),
  longDescription: text("long_description"),
  topics: text("topics", { mode: "json" }).$type<string[]>(),
  icon: text("icon"),
  color: text("color"),
  border: text("border"),
  abbrColor: text("abbr_color"),
  bg: text("bg"),
  docBook: text("doc_book"),
  docSlug: text("doc_slug"),
  category: text("category"),
  sortOrder: integer("sort_order").notNull().default(0),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ── TCodes (global registry) ──────────────────────────────────────────────────

export const tcodes = sqliteTable("tcodes", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  description: text("description"),
  longDesc: text("long_desc"),
  area: text("area"),
  type: text("type", { enum: ["create", "change", "display", "report", "execute", "config"] }),
  modules: text("modules", { mode: "json" }).$type<string[]>().default([]),
  relatedTables: text("related_tables", { mode: "json" }).$type<string[]>().default([]),
  relatedTransactions: text("related_transactions", { mode: "json" }).$type<string[]>().default([]),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ── SAP Tables (global registry) ─────────────────────────────────────────────

export const sapTables = sqliteTable("sap_tables", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description"),
  longDesc: text("long_desc"),
  tableType: text("table_type", { enum: ["transparent", "pool", "cluster", "view"] }),
  modules: text("modules", { mode: "json" }).$type<string[]>().default([]),
  fields: text("fields", { mode: "json" }).$type<Array<{ name: string; type: string; desc: string; key?: boolean }>>().default([]),
  relatedTransactions: text("related_transactions", { mode: "json" }).$type<string[]>().default([]),
  relatedTables: text("related_tables", { mode: "json" }).$type<string[]>().default([]),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ── Module Processes ──────────────────────────────────────────────────────────

export const moduleProcesses = sqliteTable("module_processes", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  abbr: text("abbr"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const processSteps = sqliteTable("process_steps", {
  id: text("id").primaryKey(),
  processId: text("process_id")
    .notNull()
    .references(() => moduleProcesses.id, { onDelete: "cascade" }),
  tcodeCode: text("tcode_code").notNull(),
  label: text("label").notNull(),
  stepOrder: integer("step_order").notNull().default(0),
});

// ── Junction tables ───────────────────────────────────────────────────────────

export const moduleTcodeLinks = sqliteTable(
  "module_tcode_links",
  {
    moduleId: text("module_id")
      .notNull()
      .references(() => modules.id, { onDelete: "cascade" }),
    tcodeId: text("tcode_id")
      .notNull()
      .references(() => tcodes.id, { onDelete: "cascade" }),
  },
  (t) => [uniqueIndex("module_tcode_links_pk").on(t.moduleId, t.tcodeId)]
);

export const moduleTableLinks = sqliteTable(
  "module_table_links",
  {
    moduleId: text("module_id")
      .notNull()
      .references(() => modules.id, { onDelete: "cascade" }),
    tableId: text("table_id")
      .notNull()
      .references(() => sapTables.id, { onDelete: "cascade" }),
  },
  (t) => [uniqueIndex("module_table_links_pk").on(t.moduleId, t.tableId)]
);

export const moduleProcessLinks = sqliteTable(
  "module_process_links",
  {
    moduleId: text("module_id")
      .notNull()
      .references(() => modules.id, { onDelete: "cascade" }),
    processId: text("process_id")
      .notNull()
      .references(() => moduleProcesses.id, { onDelete: "cascade" }),
  },
  (t) => [uniqueIndex("module_process_links_pk").on(t.moduleId, t.processId)]
);

export const processTcodeLinks = sqliteTable(
  "process_tcode_links",
  {
    processId: text("process_id")
      .notNull()
      .references(() => moduleProcesses.id, { onDelete: "cascade" }),
    tcodeId: text("tcode_id")
      .notNull()
      .references(() => tcodes.id, { onDelete: "cascade" }),
  },
  (t) => [uniqueIndex("process_tcode_links_pk").on(t.processId, t.tcodeId)]
);

export const processTableLinks = sqliteTable(
  "process_table_links",
  {
    processId: text("process_id")
      .notNull()
      .references(() => moduleProcesses.id, { onDelete: "cascade" }),
    tableId: text("table_id")
      .notNull()
      .references(() => sapTables.id, { onDelete: "cascade" }),
  },
  (t) => [uniqueIndex("process_table_links_pk").on(t.processId, t.tableId)]
);

// ── Blog posts ────────────────────────────────────────────────────────────────

export const blogPosts = sqliteTable("blog_posts", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt"),
  contentMdx: text("content_mdx"),
  category: text("category"),
  tags: text("tags", { mode: "json" }).$type<string[]>().default([]),
  coverImageUrl: text("cover_image_url"),
  authorId: text("author_id").references(() => users.id, {
    onDelete: "set null",
  }),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ── Sponsors ──────────────────────────────────────────────────────────────────

export const sponsors = sqliteTable("sponsors", {
  id: text("id").primaryKey(),
  company: text("company").notNull(),
  logoUrl: text("logo_url"),
  websiteUrl: text("website_url"),
  tier: text("tier", { enum: ["bronze", "silver", "gold", "platinum"] })
    .notNull()
    .default("bronze"),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});
