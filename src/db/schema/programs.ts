import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { users } from "./users";

export const intensivePrograms = sqliteTable(
  "intensive_programs",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    code: text("code").notNull().unique(),
    description: text("description").notNull().default(""),
    status: text("status").notNull().default("draft"), // draft|active|archived
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("intensive_programs_status_idx").on(t.status),
    index("intensive_programs_created_at_idx").on(t.createdAt),
  ],
);

export const batches = sqliteTable(
  "batches",
  {
    id: text("id").primaryKey(),
    programId: text("program_id")
      .notNull()
      .references(() => intensivePrograms.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    code: text("code").notNull().unique(),
    batchNumber: integer("batch_number"),
    startDate: integer("start_date", { mode: "timestamp_ms" }),
    endDate: integer("end_date", { mode: "timestamp_ms" }),
    capacity: integer("capacity"),
    status: text("status").notNull().default("draft"), // draft|upcoming|active|completed|archived
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("batches_program_idx").on(t.programId),
    index("batches_status_idx").on(t.status),
    index("batches_start_date_idx").on(t.startDate),
  ],
);
