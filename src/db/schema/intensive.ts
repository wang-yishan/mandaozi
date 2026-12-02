import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { users } from "./users";

export const intensiveRegistrations = sqliteTable(
  "intensive_registrations",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    fullName: text("full_name").notNull(),
    age: integer("age").notNull(),
    phoneNumber: text("phone_number").notNull(),
    phoneNumberNormalized: text("phone_number_normalized").notNull(),
    referralCodeUsed: text("referral_code_used"),
    referredByUserId: text("referred_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    batchNumber: integer("batch_number").notNull(),
    interestedClass: text("interested_class"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("intensive_registrations_batch_idx").on(
      t.batchNumber,
      t.createdAt,
      t.id,
    ),
    index("intensive_registrations_created_idx").on(t.createdAt, t.id),
    index("intensive_registrations_phone_norm_idx").on(t.phoneNumberNormalized),
    index("intensive_registrations_referred_by_idx").on(t.referredByUserId),
    index("intensive_registrations_user_idx").on(t.userId),
  ],
);
