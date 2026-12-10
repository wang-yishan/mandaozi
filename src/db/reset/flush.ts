import { createClient } from "@libsql/client";
import Database from "better-sqlite3";

type SqliteTableRow = { name: string };

const SKIP_TABLE_PREFIXES = ["sqlite_", "__drizzle"];

function shouldSkipTable(name: string): boolean {
  return SKIP_TABLE_PREFIXES.some((prefix) => name.startsWith(prefix));
}

function normalizeOnlyTables(only?: string[]): Set<string> | null {
  if (!only || only.length === 0) return null;
  const names = only
    .map((name) => name.trim())
    .filter((name) => name.length > 0);
  return names.length > 0 ? new Set(names) : null;
}

function selectTargetTables(
  tableNames: string[],
  only?: string[],
): { targetTables: string[]; missingTables: string[] } {
  const onlySet = normalizeOnlyTables(only);
  const available = tableNames.filter((name) => !shouldSkipTable(name));

  if (!onlySet) {
    return { targetTables: available, missingTables: [] };
  }

  const availableSet = new Set(available);
  const targetTables = available.filter((name) => onlySet.has(name));
  const missingTables = [...onlySet].filter((name) => !availableSet.has(name));
  return { targetTables, missingTables };
}

function quoteIdentifier(name: string): string {
  return `"${name.replace(/"/g, '""')}"`;
}

function getSqlitePath(): string {
  return process.env.SQLITE_PATH ?? "data/m.db";
}

function isProd(): boolean {
  return process.env.PROJ_STATUS === "PROD";
}

function getDbTargetLabel(): string {
  if (isProd()) {
    const url = process.env.MANDAOZI_TURSO_DATABASE_URL?.trim();
    return url
      ? `libsql/turso (${url})`
      : "libsql/turso (MANDAOZI_TURSO_DATABASE_URL missing)";
  }
  return `sqlite (${getSqlitePath()})`;
}

async function flushLocalSqlite(
  sqlitePath: string,
  only?: string[],
): Promise<{ tables: string[]; missingTables: string[] }> {
  const sqlite = new Database(sqlitePath);
  sqlite.pragma("foreign_keys = OFF");

  try {
    const tables = sqlite
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name",
      )
      .all() as SqliteTableRow[];

    const { targetTables, missingTables } = selectTargetTables(
      tables.map((row) => row.name),
      only,
    );

    const runFlush = sqlite.transaction((names: string[]) => {
      for (const name of names) {
        sqlite.prepare(`DELETE FROM ${quoteIdentifier(name)}`).run();
      }

      const hasSeq = sqlite
        .prepare(
          "SELECT name FROM sqlite_master WHERE type='table' AND name='sqlite_sequence'",
        )
        .get() as SqliteTableRow | undefined;
      if (hasSeq) {
        sqlite.prepare("DELETE FROM sqlite_sequence").run();
      }
    });

    runFlush(targetTables);
    return { tables: targetTables, missingTables };
  } finally {
    sqlite.pragma("foreign_keys = ON");
    sqlite.close();
  }
}

async function flushLibsql(
  url: string,
  authToken?: string,
  only?: string[],
): Promise<{ tables: string[]; missingTables: string[] }> {
  const client = createClient({ url, authToken });

  try {
    // Best-effort: may not persist across statements on stateless HTTP connections.
    await client.execute("PRAGMA foreign_keys = OFF");

    const result = await client.execute(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name",
    );
    const { targetTables, missingTables } = selectTargetTables(
      result.rows
        .map((row) => String(row.name ?? ""))
        .filter((name) => name.length > 0),
      only,
    );

    // Multi-pass delete handles FK ordering when PRAGMA foreign_keys=OFF doesn't persist.
    let pending = [...targetTables];
    let lastError: unknown = null;
    for (
      let pass = 0;
      pass < targetTables.length + 1 && pending.length > 0;
      pass++
    ) {
      const nextPending: string[] = [];
      for (const name of pending) {
        try {
          await client.execute(`DELETE FROM ${quoteIdentifier(name)}`);
        } catch (error) {
          lastError = error;
          nextPending.push(name);
        }
      }
      if (nextPending.length === pending.length && nextPending.length > 0) {
        throw new Error(
          `Could not flush tables due to FK constraints: ${nextPending.join(", ")}`,
          { cause: lastError instanceof Error ? lastError : undefined },
        );
      }
      pending = nextPending;
    }

    // Reset autoincrement counters when the sequence table exists.
    try {
      await client.execute("DELETE FROM sqlite_sequence");
    } catch {
      // sqlite_sequence doesn't exist on fresh DBs without AUTOINCREMENT tables.
    }

    try {
      await client.execute("PRAGMA foreign_keys = ON");
    } catch {
      // Best-effort; connection may be closing or pragma unsupported in this mode.
    }

    return { tables: targetTables, missingTables };
  } finally {
    client.close();
  }
}

export type FlushDatabaseOptions = {
  /** When provided, only these table names are flushed. */
  only?: string[];
};

export type FlushDatabaseResult = {
  tables: string[];
  missingTables: string[];
  driver: "sqlite" | "libsql";
};

export async function flushDatabase(
  options: FlushDatabaseOptions = {},
): Promise<FlushDatabaseResult> {
  if (isProd()) {
    const url = process.env.MANDAOZI_TURSO_DATABASE_URL;
    if (!url) {
      throw new Error(
        "MANDAOZI_TURSO_DATABASE_URL is required when PROJ_STATUS=PROD",
      );
    }
    const result = await flushLibsql(
      url,
      process.env.MANDAOZI_TURSO_AUTH_TOKEN,
      options.only,
    );
    return { ...result, driver: "libsql" };
  }

  const sqlitePath = getSqlitePath();
  const result = await flushLocalSqlite(sqlitePath, options.only);
  return { ...result, driver: "sqlite" };
}

function parseOnlyArgs(argv: string[]): string[] {
  const values: string[] = [];
  for (const arg of argv) {
    if (arg.startsWith("--only=") || arg.startsWith("--table=")) {
      const value = arg.slice(arg.indexOf("=") + 1);
      for (const part of value.split(",")) {
        const name = part.trim();
        if (name) values.push(name);
      }
    }
  }
  return values;
}

async function main() {
  const argv = process.argv.slice(2);
  const args = new Set(argv);
  const confirmed = args.has("--yes") || process.env.CONFIRM_DB_FLUSH === "1";
  const only = parseOnlyArgs(argv);

  if (!confirmed) {
    console.error("Refusing to flush database without confirmation.");
    console.error("Re-run with --yes or CONFIRM_DB_FLUSH=1");
    console.error("Example: bun src/db/reset/flush.ts --yes");
    console.error("Example: bun src/db/reset/flush.ts --yes --only=jwks");
    process.exit(1);
  }

  const mode = getDbTargetLabel();
  const scope =
    only.length > 0
      ? `selected table(s): ${only.join(", ")}`
      : "all app tables";
  console.log(`Connected DB: ${mode}`);
  console.log(`Flushing database...`);
  console.log(`Scope: ${scope}.`);
  console.log("Tables will be kept; only row data will be deleted.");

  const result = await flushDatabase({ only });

  if (result.missingTables.length > 0) {
    console.log(
      `Skipped missing/non-target table(s): ${result.missingTables.join(", ")}`,
    );
  }

  console.log(`Flushed ${result.tables.length} table(s):`);
  for (const name of result.tables) {
    console.log(`  - ${name}`);
  }
  console.log("Database flush complete.");
}

const isMain = (import.meta as ImportMeta & { main?: boolean }).main === true;

if (isMain) {
  main().catch((error) => {
    console.error("Database flush failed:", error);
    process.exit(1);
  });
}
