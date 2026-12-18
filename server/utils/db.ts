import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "../db/schema";

export type Db = BetterSQLite3Database<typeof schema>;
export { schema };

let db: Db | undefined;

/** One connection per server process; migrations run on first use. */
export function useDb(): Db {
  if (db) return db;
  const { dbPath, migrationsDir } = useRuntimeConfig();
  const path = process.env.INTERVIEW_PREP_DB ?? dbPath;
  mkdirSync(dirname(path), { recursive: true });
  const sqlite = new Database(path);
  sqlite.pragma("journal_mode = WAL");
  db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: migrationsDir });
  return db;
}
