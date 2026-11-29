import Database from "better-sqlite3";
import { createClient } from "@libsql/client";
import { drizzle as drizzleLibsql } from "drizzle-orm/libsql";
import { drizzle as drizzleSqlite } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

// TODO: tighten to LibSQLDatabase<typeof schema> and make repo calls async-safe.
// Local dev uses better-sqlite3 (sync) to match existing sync repos; PROD uses Turso/libSQL (async).
export type Db = any;

type DbKind = "sqlite" | "libsql";

const globalForDb = globalThis as unknown as {
  __mandaozi_sqlite?: Database.Database;
  __mandaozi_libsql?: ReturnType<typeof createClient>;
  __mandaozi_db?: Db;
  __mandaozi_db_kind?: DbKind;
};

function closeCachedDb() {
  try {
    globalForDb.__mandaozi_sqlite?.close();
  } catch {}
  try {
    globalForDb.__mandaozi_libsql?.close();
  } catch {}
  globalForDb.__mandaozi_sqlite = undefined;
  globalForDb.__mandaozi_libsql = undefined;
  globalForDb.__mandaozi_db = undefined;
  globalForDb.__mandaozi_db_kind = undefined;
}

function createDb(): { db: Db; kind: DbKind } {
  const isProd = process.env.PROJ_STATUS === "PROD";

  if (isProd) {
    if (!process.env.MANDAOZI_TURSO_DATABASE_URL) {
      throw new Error(
        "MANDAOZI_TURSO_DATABASE_URL is required when PROJ_STATUS=PROD",
      );
    }
    const client = createClient({
      url: process.env.MANDAOZI_TURSO_DATABASE_URL,
      authToken: process.env.MANDAOZI_TURSO_AUTH_TOKEN,
    });
    globalForDb.__mandaozi_libsql = client;
    return { db: drizzleLibsql(client, { schema }) as Db, kind: "libsql" };
  }

  const sqlitePath = process.env.SQLITE_PATH ?? "data/m.db";
  const sqlite = new Database(sqlitePath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  globalForDb.__mandaozi_sqlite = sqlite;
  return { db: drizzleSqlite(sqlite, { schema }) as Db, kind: "sqlite" };
}

const desiredKind: DbKind = process.env.PROJ_STATUS === "PROD" ? "libsql" : "sqlite";

if (globalForDb.__mandaozi_db && globalForDb.__mandaozi_db_kind !== desiredKind) {
  closeCachedDb();
}

const created = globalForDb.__mandaozi_db
  ? { db: globalForDb.__mandaozi_db, kind: globalForDb.__mandaozi_db_kind! }
  : createDb();

export const db: Db = created.db;

if (process.env.NODE_ENV !== "production") {
  globalForDb.__mandaozi_db = created.db;
  globalForDb.__mandaozi_db_kind = created.kind;
}


