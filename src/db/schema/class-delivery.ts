import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { classes } from "./classes";
import { classEnrollments } from "./enrollments";
import { lessons } from "./curriculum";
import { users } from "./users";

export const classSchedules = sqliteTable(
  "class_schedules",
  {
    id: text("id").primaryKey(),
    classId: text("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    dayOfWeek: integer("day_of_week"), // 0-6 optional
    startTime: text("start_time"), // HH:mm
    endTime: text("end_time"),
    timezone: text("timezone").notNull().default("Asia/Jakarta"),
    meetingUrl: text("meeting_url"),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [index("class_schedules_class_idx").on(t.classId)],
);

export const classSessions = sqliteTable(
  "class_sessions",
  {
    id: text("id").primaryKey(),
    classId: text("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    scheduleId: text("schedule_id").references(() => classSchedules.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    startsAt: integer("starts_at", { mode: "timestamp_ms" }).notNull(),
    endsAt: integer("ends_at", { mode: "timestamp_ms" }).notNull(),
    meetingUrl: text("meeting_url"),
    status: text("status").notNull().default("scheduled"), // scheduled|live|completed|cancelled
    notes: text("notes").notNull().default(""),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("class_sessions_class_idx").on(t.classId),
    index("class_sessions_starts_at_idx").on(t.startsAt),
    index("class_sessions_status_idx").on(t.status),
  ],
);

export const classAttendance = sqliteTable(
  "class_attendance",
  {
    id: text("id").primaryKey(),
    sessionId: text("session_id")
      .notNull()
      .references(() => classSessions.id, { onDelete: "cascade" }),
    enrollmentId: text("enrollment_id")
      .notNull()
      .references(() => classEnrollments.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("absent"), // present|late|absent|excused
    checkedInAt: integer("checked_in_at", { mode: "timestamp_ms" }),
    markedBy: text("marked_by").references(() => users.id, { onDelete: "set null" }),
    notes: text("notes").notNull().default(""),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    uniqueIndex("class_attendance_session_enrollment_unique").on(t.sessionId, t.enrollmentId),
    index("class_attendance_session_idx").on(t.sessionId),
    index("class_attendance_enrollment_idx").on(t.enrollmentId),
  ],
);

export const classAssignments = sqliteTable(
  "class_assignments",
  {
    id: text("id").primaryKey(),
    classId: text("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
    sessionId: text("session_id").references(() => classSessions.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    instructions: text("instructions").notNull().default(""),
    dueAt: integer("due_at", { mode: "timestamp_ms" }),
    maxScore: integer("max_score"),
    status: text("status").notNull().default("draft"), // draft|published|closed
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("class_assignments_class_idx").on(t.classId),
    index("class_assignments_due_at_idx").on(t.dueAt),
  ],
);

export const assignmentSubmissions = sqliteTable(
  "assignment_submissions",
  {
    id: text("id").primaryKey(),
    assignmentId: text("assignment_id")
      .notNull()
      .references(() => classAssignments.id, { onDelete: "cascade" }),
    enrollmentId: text("enrollment_id")
      .notNull()
      .references(() => classEnrollments.id, { onDelete: "cascade" }),
    content: text("content"),
    fileUrl: text("file_url"),
    storageKey: text("storage_key"),
    submittedAt: integer("submitted_at", { mode: "timestamp_ms" }).notNull(),
    status: text("status").notNull().default("submitted"), // submitted|reviewed|returned|late
    score: integer("score"),
    feedback: text("feedback"),
    reviewedBy: text("reviewed_by").references(() => users.id, { onDelete: "set null" }),
    reviewedAt: integer("reviewed_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    uniqueIndex("assignment_submissions_assignment_enrollment_unique").on(t.assignmentId, t.enrollmentId),
    index("assignment_submissions_assignment_idx").on(t.assignmentId),
    index("assignment_submissions_enrollment_idx").on(t.enrollmentId),
  ],
);

export const classMaterials = sqliteTable(
  "class_materials",
  {
    id: text("id").primaryKey(),
    classId: text("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
    uploadedBy: text("uploaded_by").references(() => users.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    fileUrl: text("file_url").notNull(),
    storageKey: text("storage_key"),
    materialType: text("material_type").notNull().default("file"), // file|link|video|document
    status: text("status").notNull().default("draft"), // draft|published|archived
    publishedAt: integer("published_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("class_materials_class_idx").on(t.classId),
    index("class_materials_lesson_idx").on(t.lessonId),
    index("class_materials_status_idx").on(t.status),
  ],
);
