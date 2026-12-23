import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const emailSubscriptions = sqliteTable("email_subscriptions", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  locale: text("locale"),
  source: text("source").notNull().default("landing"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});
