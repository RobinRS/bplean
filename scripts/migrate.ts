import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { mkdirSync, readdirSync, readFileSync } from "node:fs";

mkdirSync("./data", { recursive: true });

const sqlite = new Database("./data/academy.db");
sqlite.run("PRAGMA journal_mode = WAL");
sqlite.run("PRAGMA foreign_keys = ON");

const db = drizzle(sqlite);

// Run Drizzle-tracked migrations first
migrate(db, { migrationsFolder: "./drizzle" });

// Fallback: apply any .sql files whose CREATE TABLE targets don't exist yet
const tables = new Set(
  sqlite
    .query<{ name: string }, []>("SELECT name FROM sqlite_master WHERE type='table'")
    .all()
    .map((r) => r.name)
);

const sqlFiles = readdirSync("./drizzle")
  .filter((f) => f.endsWith(".sql"))
  .sort();

for (const file of sqlFiles) {
  const content = readFileSync(`./drizzle/${file}`, "utf8");
  const match = content.match(/CREATE TABLE[^`]*[`"](\w+)[`"]/);
  if (!match) continue;
  const tableName = match[1];
  if (!tables.has(tableName)) {
    sqlite.exec(content);
    console.log(`  Applied ${file} (table: ${tableName})`);
    tables.add(tableName);
  }
}

console.log("Migrations applied.");
sqlite.close();
