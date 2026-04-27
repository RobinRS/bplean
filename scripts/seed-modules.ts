import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import * as schema from "../src/server/db/schema";
import { eq } from "drizzle-orm";
import { SAP_MODULES } from "../src/lib/modules";

const sqlite = new Database("./data/academy.db");
const db = drizzle(sqlite, { schema });

let seeded = 0;
let skipped = 0;

for (const [i, m] of SAP_MODULES.entries()) {
  const exists = db
    .select({ id: schema.modules.id })
    .from(schema.modules)
    .where(eq(schema.modules.id, m.id))
    .get();

  if (exists) {
    console.log(`  skip   ${m.id} (${m.title})`);
    skipped++;
    continue;
  }

  db.insert(schema.modules)
    .values({
      id: m.id,
      slug: m.id,
      title: m.title,
      abbr: m.abbr,
      description: m.desc,
      color: m.color,
      category: m.category,
      sortOrder: i,
      published: true,
    })
    .run();

  console.log(`  seeded ${m.id} (${m.title})`);
  seeded++;
}

console.log(`\nDone — ${seeded} seeded, ${skipped} skipped.`);
sqlite.close();
