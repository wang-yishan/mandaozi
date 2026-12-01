import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { classes } from "./classes";
import { classEnrollments } from "./enrollments";
import { users } from "./users";

export const classAssessments = sqliteTable(
  "class_assessments",
  {
    id: text("id").primaryKey(),
    classId: text("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    type: text("type").notNull().default("quiz"), // quiz|exam|practical|other
    maxScore: integer("max_score").notNull().default(100),
    weight: integer("weight").notNull().default(1),
    status: text("status").notNull().default("draft"), // draft|published|closed
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [index("class_assessments_class_idx").on(t.classId)],
);

export const assessmentResults = sqliteTable(
  "assessment_results",
  {
    id: text("id").primaryKey(),
    assessmentId: text("assessment_id")
      .notNull()
      .references(() => classAssessments.id, { onDelete: "cascade" }),
    enrollmentId: text("enrollment_id")
      .notNull()
      .references(() => classEnrollments.id, { onDelete: "cascade" }),
    score: integer("score").notNull(),
    passed: integer("passed", { mode: "boolean" }).notNull().default(false),
    takenAt: integer("taken_at", { mode: "timestamp_ms" }).notNull(),
    notes: text("notes"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    uniqueIndex("assessment_results_assessment_enrollment_unique").on(t.assessmentId, t.enrollmentId),
    index("assessment_results_enrollment_idx").on(t.enrollmentId),
  ],
);

export const classProgress = sqliteTable(
  "class_progress",
  {
    id: text("id").primaryKey(),
    enrollmentId: text("enrollment_id")
      .notNull()
      .references(() => classEnrollments.id, { onDelete: "cascade" }),
    attendanceRate: integer("attendance_rate").notNull().default(0),
    assignmentCompletionRate: integer("assignment_completion_rate").notNull().default(0),
    assessmentScore: integer("assessment_score").notNull().default(0),
    overallProgress: integer("overall_progress").notNull().default(0),
    graduationEligible: integer("graduation_eligible", { mode: "boolean" }).notNull().default(false),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    uniqueIndex("class_progress_enrollment_unique").on(t.enrollmentId),
    index("class_progress_graduation_eligible_idx").on(t.graduationEligible),
  ],
);

export const graduationRequirements = sqliteTable(
  "graduation_requirements",
  {
    id: text("id").primaryKey(),
    classId: text("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    minAttendanceRate: integer("min_attendance_rate").notNull().default(80),
    minAssignmentCompletion: integer("min_assignment_completion").notNull().default(80),
    minAssessmentScore: integer("min_assessment_score").notNull().default(70),
    requireInstructorApproval: integer("require_instructor_approval", { mode: "boolean" })
      .notNull()
      .default(true),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [uniqueIndex("graduation_requirements_class_unique").on(t.classId)],
);

export const classCompletions = sqliteTable(
  "class_completions",
  {
    id: text("id").primaryKey(),
    classId: text("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    enrollmentId: text("enrollment_id")
      .notNull()
      .references(() => classEnrollments.id, { onDelete: "cascade" }),
    completedAt: integer("completed_at", { mode: "timestamp_ms" }).notNull(),
    completedBy: text("completed_by").references(() => users.id, { onDelete: "set null" }),
    status: text("status").notNull().default("completed"), // completed|revoked
  },
  (t) => [
    uniqueIndex("class_completions_enrollment_unique").on(t.enrollmentId),
    index("class_completions_class_idx").on(t.classId),
  ],
);

export const certificates = sqliteTable(
  "certificates",
  {
    id: text("id").primaryKey(),
    enrollmentId: text("enrollment_id")
      .notNull()
      .references(() => classEnrollments.id, { onDelete: "cascade" }),
    classId: text("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    certificateNumber: text("certificate_number").notNull().unique(),
    issuedAt: integer("issued_at", { mode: "timestamp_ms" }).notNull(),
    issuedBy: text("issued_by").references(() => users.id, { onDelete: "set null" }),
    fileUrl: text("file_url"),
    storageKey: text("storage_key"),
    status: text("status").notNull().default("issued"), // issued|revoked
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    uniqueIndex("certificates_enrollment_unique").on(t.enrollmentId),
    index("certificates_class_idx").on(t.classId),
  ],
);
