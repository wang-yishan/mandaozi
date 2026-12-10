import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { users } from "./users";

export const curricula = sqliteTable(
  "curricula",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    content: text("content").notNull().default(""),
    contentFormat: text("content_format").notNull().default("md"),
    status: text("status").notNull().default("draft"), // draft|active|archived
    createdBy: text("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("curricula_status_idx").on(t.status),
    index("curricula_created_at_idx").on(t.createdAt),
  ],
);
