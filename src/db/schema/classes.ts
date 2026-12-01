import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { curricula } from "./curriculum";
import { intensiveRegistrations } from "./intensive";
import { batches, intensivePrograms } from "./programs";
import { users } from "./users";

export const classes = sqliteTable(
  "classes",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    code: text("code").notNull(),
    programId: text("program_id").references(() => intensivePrograms.id, {
      onDelete: "set null",
    }),
    batchId: text("batch_id").references(() => batches.id, {
      onDelete: "set null",
    }),
    curriculumId: text("curriculum_id").references(() => curricula.id, {
      onDelete: "set null",
    }),
    description: text("description").notNull().default(""),
    learningObjectives: text("learning_objectives").notNull().default(""),
    programDurationValue: integer("program_duration_value").notNull(),
    programDurationUnit: text("program_duration_unit")
      .notNull()
      .default("months"),
    startDate: integer("start_date", { mode: "timestamp_ms" }).notNull(),
    endDate: integer("end_date", { mode: "timestamp_ms" }).notNull(),
    maxStudentCapacity: integer("max_student_capacity").notNull(),
    level: text("level").notNull(), // beginner | elementary | intermediate
    status: text("status").notNull().default("draft"), // draft | upcoming | active | completed | archived
    createdByAdminId: text("created_by_admin_id").references(() => users.id, {
      onDelete: "set null",
    }),
    updatedByAdminId: text("updated_by_admin_id").references(() => users.id, {
      onDelete: "set null",
    }),
    archivedAt: integer("archived_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    uniqueIndex("classes_code_unique").on(t.code),
    index("classes_program_idx").on(t.programId),
    index("classes_batch_idx").on(t.batchId),
    index("classes_curriculum_idx").on(t.curriculumId),
    index("classes_status_idx").on(t.status),
    index("classes_start_date_idx").on(t.startDate),
    index("classes_created_at_idx").on(t.createdAt),
  ],
);

export const classInstructors = sqliteTable(
  "class_instructors",
  {
    id: text("id").primaryKey(),
    classId: text("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    adminUserId: text("admin_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    assignedByAdminId: text("assigned_by_admin_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    uniqueIndex("class_instructors_class_admin_unique").on(
      t.classId,
      t.adminUserId,
    ),
    index("class_instructors_class_idx").on(t.classId),
    index("class_instructors_admin_idx").on(t.adminUserId),
  ],
);

export const classStudents = sqliteTable(
  "class_students",
  {
    id: text("id").primaryKey(),
    classId: text("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    studentType: text("student_type").notNull(), // user | intensive_registration
    userId: text("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    intensiveRegistrationId: text("intensive_registration_id").references(
      () => intensiveRegistrations.id,
      { onDelete: "set null" },
    ),
    studentName: text("student_name").notNull(),
    studentPhone: text("student_phone"),
    studentEmail: text("student_email"),
    assignedByAdminId: text("assigned_by_admin_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("class_students_class_idx").on(t.classId),
    index("class_students_user_idx").on(t.userId),
    index("class_students_intensive_idx").on(t.intensiveRegistrationId),
  ],
);
