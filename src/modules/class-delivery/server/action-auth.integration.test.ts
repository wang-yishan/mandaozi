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

const dir = mkdtempSync(join(tmpdir(), "mandaozi-action-auth-"));
const sqlite = new Database(join(dir, "test.db"));
sqlite.pragma("foreign_keys = ON");
const testDb = drizzle(sqlite, { schema });

let currentAdmin: any = { id: "admin1", role: "admin", name: "Admin" };
let currentUser: any = { id: "stu1" };

mock.module("@/db", () => ({
  get db() {
    return testDb;
  },
}));
mock.module("next/cache", () => ({ revalidatePath: () => undefined }));
mock.module("next/headers", () => ({ headers: async () => new Headers() }));
mock.module("@/features/auth/server/admin/session", () => ({
  getCurrentAdmin: async () => currentAdmin,
}));
mock.module("@/features/auth/server/config", () => ({
  auth: {
    api: {
      getSession: async () => (currentUser ? { user: currentUser } : null),
    },
  },
}));

function ensureTables() {
  migrate(testDb, { migrationsFolder: "src/db/migrations" });
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS intensive_programs (id text PRIMARY KEY NOT NULL, name text NOT NULL, code text NOT NULL UNIQUE, description text DEFAULT '' NOT NULL, status text DEFAULT 'draft' NOT NULL, created_by text, created_at integer NOT NULL, updated_at integer NOT NULL);
    CREATE TABLE IF NOT EXISTS batches (id text PRIMARY KEY NOT NULL, program_id text NOT NULL, name text NOT NULL, code text NOT NULL UNIQUE, batch_number integer, start_date integer, end_date integer, capacity integer, status text DEFAULT 'draft' NOT NULL, created_by text, created_at integer NOT NULL, updated_at integer NOT NULL);
    CREATE TABLE IF NOT EXISTS curricula (id text PRIMARY KEY NOT NULL, name text NOT NULL, description text DEFAULT '' NOT NULL, status text DEFAULT 'draft' NOT NULL, created_by text, created_at integer NOT NULL, updated_at integer NOT NULL);
    CREATE TABLE IF NOT EXISTS learning_modules (id text PRIMARY KEY NOT NULL, curriculum_id text NOT NULL, title text NOT NULL, description text DEFAULT '' NOT NULL, sequence integer DEFAULT 0 NOT NULL, created_at integer NOT NULL, updated_at integer NOT NULL);
    CREATE TABLE IF NOT EXISTS lessons (id text PRIMARY KEY NOT NULL, module_id text NOT NULL, title text NOT NULL, content text DEFAULT '' NOT NULL, sequence integer DEFAULT 0 NOT NULL, estimated_minutes integer, created_at integer NOT NULL, updated_at integer NOT NULL);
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
  currentAdmin = { id: "admin1", role: "admin", name: "Admin" };
  currentUser = { id: "stu1" };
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

beforeAll(() => ensureTables());
beforeEach(() => reset());
afterAll(() => {
  try {
    sqlite.close();
  } catch {}
  rmSync(dir, { recursive: true, force: true });
});

describe("real server actions with mocked auth/db harness", () => {
  it("enrollment lifecycle actions enforce admin and gate student access", async () => {
    const now = new Date();
    seed(now);
    const actions = await import("./actions");
    const student = await import("./student-actions");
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

    currentUser = { id: "stu1" };
    await expect(student.getMyClassDeliveryAction("c1")).rejects.toThrow(
      "ACCESS_DENIED",
    );

    currentAdmin = { id: "admin1", role: "admin", name: "Admin" };
    await actions.activateEnrollmentAction("e1");
    await actions.grantEnrollmentAccessAction("e1");

    const data = await student.getMyClassDeliveryAction("c1");
    expect(data.class?.id).toBe("c1");
    expect(data.enrollment?.status).toBe("active");
  });

  it("material actions enforce admin/instructor manage and student published-only access", async () => {
    const now = new Date();
    seed(now);
    const actions = await import("./actions");
    const student = await import("./student-actions");
    // seed active enrollment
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

    currentAdmin = { id: "admin1", role: "admin", name: "Admin" };
    const fdDraft = new FormData();
    fdDraft.set("classId", "c1");
    fdDraft.set("title", "Draft");
    fdDraft.set("fileUrl", "https://x/d");
    fdDraft.set("publish", "false");
    await actions.uploadClassMaterialAction(fdDraft);
    const fdPub = new FormData();
    fdPub.set("classId", "c1");
    fdPub.set("title", "Pub");
    fdPub.set("fileUrl", "https://x/p");
    fdPub.set("publish", "true");
    await actions.uploadClassMaterialAction(fdPub);

    currentUser = { id: "stu1" };
    const mats = await actions.listPublishedMaterialsForStudentAction("c1");
    expect(mats).toHaveLength(1);
    expect((mats[0] as any).title).toBe("Pub");

    // non-admin cannot list admin materials action
    currentAdmin = null as any;
    await expect(actions.listMaterialsByClassAction("c1")).rejects.toThrow(
      "UNAUTHORIZED",
    );
  });

  it("submission/review and graduation/certificate issuance work through real actions", async () => {
    const now = new Date();
    seed(now);
    const actions = await import("./actions");
    const student = await import("./student-actions");
    // active enrollment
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

    currentAdmin = { id: "admin1", role: "admin", name: "Admin" };
    const asg = await actions.createAssignmentAction({
      classId: "c1",
      title: "A1",
      instructions: "do it",
      status: "published",
    });
    expect((asg as any).status).toBe("published");

    currentUser = { id: "stu1" };
    const sub = (await student.submitAssignmentAction)
      ? await student.submitAssignmentAction({
          assignmentId: (asg as any).id,
          content: "my answer",
        })
      : await actions.submitAssignmentAction({
          assignmentId: (asg as any).id,
          content: "my answer",
        });
    expect(["submitted", "late"]).toContain((sub as any).status);

    currentAdmin = { id: "admin1", role: "admin", name: "Admin" };
    const subs = await actions.listSubmissionsByAssignmentAction(
      (asg as any).id,
    );
    expect(subs).toHaveLength(1);
    await actions.reviewSubmissionAction({
      submissionId: (subs[0] as any).id,
      classId: "c1",
      score: 95,
      feedback: "Great",
      status: "reviewed",
    });
    const subs2 = await actions.listSubmissionsByAssignmentAction(
      (asg as any).id,
    );
    expect((subs2[0] as any).status).toBe("reviewed");

    // graduation/cert
    await actions.upsertGraduationRequirementsAction({
      classId: "c1",
      minAttendanceRate: 0,
      minAssignmentCompletion: 0,
      minAssessmentScore: 0,
      requireInstructorApproval: false,
    });
    const progress = await actions.listClassProgressAction("c1");
    expect((progress[0] as any).progress.graduationEligible).toBe(true);
    const cert = await actions.issueCertificateAction("c1", "e1");
    expect((cert as any).certificateNumber).toContain("CERT-");
    const cert2 = await actions.issueCertificateAction("c1", "e1");
    expect((cert2 as any).id).toBe((cert as any).id);
  });
});
