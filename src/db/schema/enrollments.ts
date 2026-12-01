import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { classes } from "./classes";
import { intensiveRegistrations } from "./intensive";
import { users } from "./users";

export const classEnrollments = sqliteTable(
  "class_enrollments",
  {
    id: text("id").primaryKey(),
    classId: text("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    studentType: text("student_type").notNull(), // user|intensive_registration
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    intensiveRegistrationId: text("intensive_registration_id").references(
      () => intensiveRegistrations.id,
      { onDelete: "set null" },
    ),
    studentName: text("student_name").notNull(),
    studentPhone: text("student_phone"),
    studentEmail: text("student_email"),
    status: text("status").notNull().default("pending"), // pending|active|completed|dropped|cancelled
    enrolledAt: integer("enrolled_at", { mode: "timestamp_ms" }).notNull(),
    activatedAt: integer("activated_at", { mode: "timestamp_ms" }),
    accessGrantedAt: integer("access_granted_at", { mode: "timestamp_ms" }),
    completedAt: integer("completed_at", { mode: "timestamp_ms" }),
    assignedBy: text("assigned_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("class_enrollments_class_idx").on(t.classId),
    index("class_enrollments_user_idx").on(t.userId),
    index("class_enrollments_intensive_idx").on(t.intensiveRegistrationId),
    index("class_enrollments_status_idx").on(t.status),
    uniqueIndex("class_enrollments_class_user_unique").on(t.classId, t.userId),
    uniqueIndex("class_enrollments_class_intensive_unique").on(
      t.classId,
      t.intensiveRegistrationId,
    ),
  ],
);
