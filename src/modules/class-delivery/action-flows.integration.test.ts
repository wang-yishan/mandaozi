import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  mock,
} from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Database from "better-sqlite3";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "@/db/schema";

const dir = mkdtempSync(join(tmpdir(), "mandaozi-actions-"));
const sqlite = new Database(join(dir, "test.db"));
sqlite.pragma("foreign_keys = ON");
const testDb = drizzle(sqlite, { schema });

mock.module("@/db", () => ({
  get db() {
    return testDb;
  },
}));

function ensureTables() {
  migrate(testDb, { migrationsFolder: "src/db/migrations" });
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS class_enrollments (id text PRIMARY KEY NOT NULL, class_id text NOT NULL, student_type text NOT NULL, user_id text, intensive_registration_id text, student_name text NOT NULL, student_phone text, student_email text, status text DEFAULT 'pending' NOT NULL, enrolled_at integer NOT NULL, activated_at integer, access_granted_at integer, completed_at integer, assigned_by text, created_at integer NOT NULL, updated_at integer NOT NULL);
    CREATE TABLE IF NOT EXISTS class_schedules (id text PRIMARY KEY NOT NULL, class_id text NOT NULL, title text NOT NULL, day_of_week integer, start_time text, end_time text, timezone text DEFAULT 'Asia/Jakarta' NOT NULL, meeting_url text, is_active integer DEFAULT 1 NOT NULL, created_at integer NOT NULL, updated_at integer NOT NULL);
    CREATE TABLE IF NOT EXISTS class_sessions (id text PRIMARY KEY NOT NULL, class_id text NOT NULL, schedule_id text, title text NOT NULL, starts_at integer NOT NULL, ends_at integer NOT NULL, meeting_url text, status text DEFAULT 'scheduled' NOT NULL, notes text DEFAULT '' NOT NULL, created_at integer NOT NULL, updated_at integer NOT NULL);
    CREATE TABLE IF NOT EXISTS class_attendance (id text PRIMARY KEY NOT NULL, session_id text NOT NULL, enrollment_id text NOT NULL, status text DEFAULT 'absent' NOT NULL, checked_in_at integer, marked_by text, notes text DEFAULT '' NOT NULL, created_at integer NOT NULL, updated_at integer NOT NULL);
    CREATE TABLE IF NOT EXISTS class_materials (id text PRIMARY KEY NOT NULL, class_id text NOT NULL, lesson_id text, uploaded_by text, title text NOT NULL, file_url text NOT NULL, storage_key text, material_type text DEFAULT 'file' NOT NULL, status text DEFAULT 'draft' NOT NULL, published_at integer, created_at integer NOT NULL, updated_at integer NOT NULL);
    CREATE TABLE IF NOT EXISTS class_assignments (id text PRIMARY KEY NOT NULL, class_id text NOT NULL, lesson_id text, session_id text, title text NOT NULL, instructions text DEFAULT '' NOT NULL, due_at integer, max_score integer, status text DEFAULT 'draft' NOT NULL, created_by text, created_at integer NOT NULL, updated_at integer NOT NULL);
    CREATE TABLE IF NOT EXISTS assignment_submissions (id text PRIMARY KEY NOT NULL, assignment_id text NOT NULL, enrollment_id text NOT NULL, content text, file_url text, storage_key text, submitted_at integer NOT NULL, status text DEFAULT 'submitted' NOT NULL, score integer, feedback text, reviewed_by text, reviewed_at integer, created_at integer NOT NULL, updated_at integer NOT NULL);
    CREATE TABLE IF NOT EXISTS class_assessments (id text PRIMARY KEY NOT NULL, class_id text NOT NULL, title text NOT NULL, type text DEFAULT 'quiz' NOT NULL, max_score integer DEFAULT 100 NOT NULL, weight integer DEFAULT 1 NOT NULL, status text DEFAULT 'draft' NOT NULL, created_at integer NOT NULL, updated_at integer NOT NULL);
    CREATE TABLE IF NOT EXISTS assessment_results (id text PRIMARY KEY NOT NULL, assessment_id text NOT NULL, enrollment_id text NOT NULL, score integer NOT NULL, passed integer DEFAULT 0 NOT NULL, taken_at integer NOT NULL, notes text, created_at integer NOT NULL);
    CREATE TABLE IF NOT EXISTS class_progress (id text PRIMARY KEY NOT NULL, enrollment_id text NOT NULL, attendance_rate integer DEFAULT 0 NOT NULL, assignment_completion_rate integer DEFAULT 0 NOT NULL, assessment_score integer DEFAULT 0 NOT NULL, overall_progress integer DEFAULT 0 NOT NULL, graduation_eligible integer DEFAULT 0 NOT NULL, updated_at integer NOT NULL);
    CREATE TABLE IF NOT EXISTS graduation_requirements (id text PRIMARY KEY NOT NULL, class_id text NOT NULL, min_attendance_rate integer DEFAULT 80 NOT NULL, min_assignment_completion integer DEFAULT 80 NOT NULL, min_assessment_score integer DEFAULT 70 NOT NULL, require_instructor_approval integer DEFAULT 1 NOT NULL, created_at integer NOT NULL, updated_at integer NOT NULL);
    CREATE TABLE IF NOT EXISTS class_completions (id text PRIMARY KEY NOT NULL, class_id text NOT NULL, enrollment_id text NOT NULL, completed_at integer NOT NULL, completed_by text, status text DEFAULT 'completed' NOT NULL);
    CREATE TABLE IF NOT EXISTS certificates (id text PRIMARY KEY NOT NULL, enrollment_id text NOT NULL, class_id text NOT NULL, certificate_number text NOT NULL UNIQUE, issued_at integer NOT NULL, issued_by text, file_url text, storage_key text, status text DEFAULT 'issued' NOT NULL, created_at integer NOT NULL);
    CREATE UNIQUE INDEX IF NOT EXISTS assignment_submissions_assignment_enrollment_unique ON assignment_submissions (assignment_id, enrollment_id);
    CREATE UNIQUE INDEX IF NOT EXISTS class_progress_enrollment_unique ON class_progress (enrollment_id);
    CREATE UNIQUE INDEX IF NOT EXISTS certificates_enrollment_unique ON certificates (enrollment_id);
  `);
  for (const stmt of [
    "ALTER TABLE classes ADD COLUMN program_id text",
    "ALTER TABLE classes ADD COLUMN batch_id text",
    "ALTER TABLE classes ADD COLUMN curriculum_id text",
  ]) {
    try {
      sqlite.exec(stmt);
    } catch {}
  }
}

function reset() {
  const tables = [
    "certificates",
    "class_completions",
    "class_progress",
    "assessment_results",
    "class_assessments",
    "assignment_submissions",
    "class_assignments",
    "class_materials",
    "class_attendance",
    "class_sessions",
    "class_schedules",
    "class_enrollments",
    "class_instructors",
    "class_students",
    "classes",
    "users",
  ];
  sqlite.exec("PRAGMA foreign_keys = OFF;");
  for (const t of tables) {
    try {
      sqlite.exec(`DELETE FROM ${t}`);
    } catch {}
  }
  sqlite.exec("PRAGMA foreign_keys = ON;");
}

function seed(now: Date) {
  testDb
    .insert(schema.users)
    .values({
      id: "admin1",
      name: "Admin",
      email: "a@a.com",
      emailVerified: true,
      role: "admin",
      createdAt: now,
      updatedAt: now,
    })
    .run();
  testDb
    .insert(schema.users)
    .values({
      id: "stu1",
      name: "Student",
      email: "s@s.com",
      emailVerified: true,
      role: "user",
      createdAt: now,
      updatedAt: now,
    })
    .run();
  testDb
    .insert(schema.classes)
    .values({
      id: "c1",
      name: "Class 1",
      code: "C1",
      description: "",
      learningObjectives: "",
      programDurationValue: 3,
      programDurationUnit: "months",
      startDate: now,
      endDate: now,
      maxStudentCapacity: 20,
      level: "beginner",
      status: "active",
      createdAt: now,
      updatedAt: now,
    })
    .run();
}

beforeAll(() => {
  ensureTables();
});
beforeEach(() => {
  reset();
});
afterAll(() => {
  try {
    sqlite.close();
  } catch {}
  rmSync(dir, { recursive: true, force: true });
});

describe("real repo flow integration (mocked db singleton)", () => {
  it("enrollment access requires active enrollment with accessGrantedAt", async () => {
    const now = new Date();
    seed(now);
    const {
      canAccessClassContent,
      setEnrollmentStatus,
      grantEnrollmentAccess,
    } = await import("@/db/repositories/enrollments.repo");
    testDb
      .insert(schema.classEnrollments)
      .values({
        id: "e1",
        classId: "c1",
        studentType: "user",
        userId: "stu1",
        studentName: "Student",
        status: "pending",
        enrolledAt: now,
        createdAt: now,
        updatedAt: now,
      })
      .run();
    expect(await canAccessClassContent("stu1", "c1")).toBe(false);
    await setEnrollmentStatus("e1", "active", "admin1");
    testDb
      .update(schema.classEnrollments)
      .set({ accessGrantedAt: null })
      .where(eq(schema.classEnrollments.id, "e1"))
      .run();
    expect(await canAccessClassContent("stu1", "c1")).toBe(false);
    await grantEnrollmentAccess("e1", "admin1");
    expect(await canAccessClassContent("stu1", "c1")).toBe(true);
  });

  it("material permissions: admin/instructor can manage; students get published only", async () => {
    const now = new Date();
    seed(now);
    const { createMaterial, listMaterialsByClass, canManageClassMaterials } =
      await import("@/db/repositories/materials.repo");
    expect(await canManageClassMaterials("admin1", "c1", "admin")).toBe(true);
    expect(await canManageClassMaterials("stu1", "c1", "user")).toBe(false);
    testDb
      .insert(schema.classInstructors)
      .values({
        id: "ci1",
        classId: "c1",
        adminUserId: "admin1",
        createdAt: now,
      })
      .run();
    expect(await canManageClassMaterials("admin1", "c1", "user")).toBe(true);
    await createMaterial({
      classId: "c1",
      uploadedBy: "admin1",
      title: "Draft",
      fileUrl: "https://x/d",
      status: "draft",
    });
    await createMaterial({
      classId: "c1",
      uploadedBy: "admin1",
      title: "Pub",
      fileUrl: "https://x/p",
      status: "published",
    });
    const pub = await listMaterialsByClass("c1", { publishedOnly: true });
    expect(pub).toHaveLength(1);
    expect(pub[0].title).toBe("Pub");
  });

  it("assignment submission requires active access and review updates state", async () => {
    const now = new Date();
    seed(now);
    const { submitAssignment, reviewSubmission, listSubmissionsByAssignment } =
      await import("@/db/repositories/assignments.repo");
    testDb
      .insert(schema.classAssignments)
      .values({
        id: "a1",
        classId: "c1",
        title: "A1",
        instructions: "",
        status: "published",
        createdBy: "admin1",
        createdAt: now,
        updatedAt: now,
      })
      .run();
    testDb
      .insert(schema.classEnrollments)
      .values({
        id: "e1",
        classId: "c1",
        studentType: "user",
        userId: "stu1",
        studentName: "Student",
        status: "pending",
        enrolledAt: now,
        createdAt: now,
        updatedAt: now,
      })
      .run();
    await expect(
      submitAssignment({ assignmentId: "a1", userId: "stu1", content: "hi" }),
    ).rejects.toThrow("ACTIVE_ENROLLMENT_REQUIRED");
    testDb
      .update(schema.classEnrollments)
      .set({
        status: "active",
        activatedAt: now,
        accessGrantedAt: now,
        updatedAt: now,
      })
      .where(eq(schema.classEnrollments.id, "e1"))
      .run();
    const sub = await submitAssignment({
      assignmentId: "a1",
      userId: "stu1",
      content: "hi",
    });
    expect(sub?.status === "submitted" || sub?.status === "late").toBe(true);
    await reviewSubmission({
      submissionId: sub!.id,
      score: 88,
      feedback: "Good",
      reviewedBy: "admin1",
      status: "reviewed",
    });
    const subs = await listSubmissionsByAssignment("a1");
    expect(subs[0].status).toBe("reviewed");
    expect(subs[0].score).toBe(88);
  });

  it("graduation/certificate issuance requires eligibility and is unique", async () => {
    const now = new Date();
    seed(now);
    const { issueCertificate, refreshEnrollmentProgress } = await import(
      "@/db/repositories/progress.repo"
    );
    testDb
      .insert(schema.classEnrollments)
      .values({
        id: "e1",
        classId: "c1",
        studentType: "user",
        userId: "stu1",
        studentName: "Student",
        status: "active",
        enrolledAt: now,
        activatedAt: now,
        accessGrantedAt: now,
        createdAt: now,
        updatedAt: now,
      })
      .run();
    testDb
      .insert(schema.graduationRequirements)
      .values({
        id: "g1",
        classId: "c1",
        minAttendanceRate: 80,
        minAssignmentCompletion: 80,
        minAssessmentScore: 70,
        requireInstructorApproval: false,
        createdAt: now,
        updatedAt: now,
      })
      .run();
    const progress = await refreshEnrollmentProgress("c1", "e1");
    expect(progress?.graduationEligible).toBe(true);
    const cert = await issueCertificate({
      classId: "c1",
      enrollmentId: "e1",
      issuedBy: "admin1",
    });
    expect(cert.certificateNumber).toContain("CERT-");
    const cert2 = await issueCertificate({
      classId: "c1",
      enrollmentId: "e1",
      issuedBy: "admin1",
    });
    expect(cert2.id).toBe(cert.id);
  });

  it("schedules and assessment results are queryable for delivery flows", async () => {
    const now = new Date();
    seed(now);
    const { createSchedule, listSchedulesByClass } = await import(
      "@/db/repositories/sessions.repo"
    );
    const {
      createClassAssessment,
      recordAssessmentResult,
      listAssessmentResultsByEnrollment,
    } = await import("@/db/repositories/progress.repo");
    await createSchedule({
      classId: "c1",
      title: "Weekly",
      dayOfWeek: 1,
      startTime: "09:00",
      endTime: "10:00",
    });
    const schedules = await listSchedulesByClass("c1");
    expect(schedules).toHaveLength(1);
    testDb
      .insert(schema.classEnrollments)
      .values({
        id: "e1",
        classId: "c1",
        studentType: "user",
        userId: "stu1",
        studentName: "Student",
        status: "active",
        enrolledAt: now,
        activatedAt: now,
        accessGrantedAt: now,
        createdAt: now,
        updatedAt: now,
      })
      .run();
    const asmt = await createClassAssessment({
      classId: "c1",
      title: "Quiz 1",
      type: "quiz",
      maxScore: 100,
      status: "published",
    });
    await recordAssessmentResult({
      assessmentId: asmt.id,
      enrollmentId: "e1",
      score: 90,
      passed: true,
      notes: "ok",
    });
    const results = await listAssessmentResultsByEnrollment("e1");
    expect(results).toHaveLength(1);
    expect(results[0].score).toBe(90);
  });
});
