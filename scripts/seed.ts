import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import * as schema from "../src/server/db/schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@abap-academy.dev";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "changeme123!";
const ADMIN_NAME = process.env.ADMIN_NAME ?? "Admin";

const sqlite = new Database("./data/academy.db");
const db = drizzle(sqlite, { schema });

const existing = db
  .select()
  .from(schema.users)
  .where(eq(schema.users.email, ADMIN_EMAIL))
  .get();

if (existing) {
  console.log(`Admin already exists: ${ADMIN_EMAIL}`);
} else {
  const userId = randomUUID();
  const accountId = randomUUID();
  const { hashPassword } = await import("@better-auth/utils/password");
  const hashedPassword = await hashPassword(ADMIN_PASSWORD);

  db.insert(schema.users)
    .values({
      id: userId,
      email: ADMIN_EMAIL,
      name: ADMIN_NAME,
      emailVerified: true,
      role: "admin",
    })
    .run();

  db.insert(schema.accounts)
    .values({
      id: accountId,
      userId,
      accountId: userId,
      providerId: "credential",
      password: hashedPassword,
    })
    .run();

  console.log(`Admin seeded: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
}

// ── Project categories ────────────────────────────────────────────────────────

const categories = [
  { id: randomUUID(), name: "Tools & Utilities", slug: "tools-utilities" },
  { id: randomUUID(), name: "Reporting & ALV", slug: "reporting-alv" },
  { id: randomUUID(), name: "Fiori & UI5", slug: "fiori-ui5" },
  { id: randomUUID(), name: "BAPIs & RFCs", slug: "bapis-rfcs" },
  { id: randomUUID(), name: "Database & AMDP", slug: "database-amdp" },
  { id: randomUUID(), name: "Enhancements", slug: "enhancements" },
  { id: randomUUID(), name: "Forms & Output", slug: "forms-output" },
  { id: randomUUID(), name: "Testing & Quality", slug: "testing-quality" },
];

for (const cat of categories) {
  const exists = db
    .select()
    .from(schema.projectCategories)
    .where(eq(schema.projectCategories.slug, cat.slug))
    .get();
  if (!exists) {
    db.insert(schema.projectCategories).values(cat).run();
    console.log(`Category seeded: ${cat.name}`);
  }
}

sqlite.close();
