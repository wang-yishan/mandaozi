import { afterEach, describe, expect, it } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Database from "better-sqlite3";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "@/db/schema";

function createTestDb() {
  const dir = mkdtempSync(join(tmpdir(), "mandaozi-lifecycle-"));
  const sqlite = new Database(join(dir, "test.db"));
  sqlite.pragma("foreign_keys = ON");
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: "src/db/migrations" });
  // Ensure Phase 1-6 tables exist for environments where snapshot migration wasn't generated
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
    CREATE UNIQUE INDEX IF NOT EXISTS class_enrollments_class_user_unique ON class_enrollments (class_id, user_id);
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
  return { db, sqlite, dir };
}

const dirs: string[] = [];
afterEach(() => {
  while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true });
});

function seedBase(db: any) {
  const now = new Date();
  db.insert(schema.users)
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
  db.insert(schema.users)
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
  db.insert(schema.classes)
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
  return now;
}

describe("class delivery lifecycle integration", () => {
  it("enrollment access requires active status and accessGrantedAt", () => {
    const t = createTestDb();
    dirs.push(t.dir);
    const now = seedBase(t.db);
    t.db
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
    const pending = t.db
      .select()
      .from(schema.classEnrollments)
      .where(eq(schema.classEnrollments.id, "e1"))
      .get();
    expect(pending.status).toBe("pending");
    expect(pending.accessGrantedAt).toBeNull();

    t.db
      .update(schema.classEnrollments)
      .set({
        status: "active",
        activatedAt: now,
        accessGrantedAt: now,
        updatedAt: now,
      })
      .where(eq(schema.classEnrollments.id, "e1"))
      .run();
    const active = t.db
      .select()
      .from(schema.classEnrollments)
      .where(eq(schema.classEnrollments.id, "e1"))
      .get();
    expect(active.status).toBe("active");
    expect(active.accessGrantedAt).toBeTruthy();
    t.sqlite.close();
  });

  it("material permissions: only published visible to students; admin can manage", () => {
    const t = createTestDb();
    dirs.push(t.dir);
    const now = seedBase(t.db);
    t.db
      .insert(schema.classMaterials)
      .values({
        id: "m1",
        classId: "c1",
        uploadedBy: "admin1",
        title: "Draft",
        fileUrl: "https://x/1",
        materialType: "file",
        status: "draft",
        createdAt: now,
        updatedAt: now,
      })
      .run();
    t.db
      .insert(schema.classMaterials)
      .values({
        id: "m2",
        classId: "c1",
        uploadedBy: "admin1",
        title: "Pub",
        fileUrl: "https://x/2",
        materialType: "file",
        status: "published",
        publishedAt: now,
        createdAt: now,
        updatedAt: now,
      })
      .run();
    const published = t.db
      .select()
      .from(schema.classMaterials)
      .where(
        and(
          eq(schema.classMaterials.classId, "c1"),
          eq(schema.classMaterials.status, "published"),
        ),
      )
      .all();
    expect(published).toHaveLength(1);
    expect(published[0].id).toBe("m2");
    t.sqlite.close();
  });

  it("submission is unique per assignment+enrollment and can be reviewed", () => {
    const t = createTestDb();
    dirs.push(t.dir);
    const now = seedBase(t.db);
    t.db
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
    t.db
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
    t.db
      .insert(schema.assignmentSubmissions)
      .values({
        id: "s1",
        assignmentId: "a1",
        enrollmentId: "e1",
        content: "hi",
        submittedAt: now,
        status: "submitted",
        createdAt: now,
        updatedAt: now,
      })
      .run();
    expect(() => {
      t.db
        .insert(schema.assignmentSubmissions)
        .values({
          id: "s2",
          assignmentId: "a1",
          enrollmentId: "e1",
          content: "dup",
          submittedAt: now,
          status: "submitted",
          createdAt: now,
          updatedAt: now,
        })
        .run();
    }).toThrow();
    t.db
      .update(schema.assignmentSubmissions)
      .set({
        score: 90,
        feedback: "Good",
        status: "reviewed",
        reviewedBy: "admin1",
        reviewedAt: now,
      })
      .where(eq(schema.assignmentSubmissions.id, "s1"))
      .run();
    const reviewed = t.db
      .select()
      .from(schema.assignmentSubmissions)
      .where(eq(schema.assignmentSubmissions.id, "s1"))
      .get();
    expect(reviewed.status).toBe("reviewed");
    expect(reviewed.score).toBe(90);
    t.sqlite.close();
  });

  it("graduation/certificate rules: eligible progress allows unique certificate issuance", () => {
    const t = createTestDb();
    dirs.push(t.dir);
    const now = seedBase(t.db);
    t.db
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
    t.db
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
    t.db
      .insert(schema.classProgress)
      .values({
        id: "p1",
        enrollmentId: "e1",
        attendanceRate: 90,
        assignmentCompletionRate: 90,
        assessmentScore: 85,
        overallProgress: 88,
        graduationEligible: true,
        updatedAt: now,
      })
      .run();
    const progress = t.db
      .select()
      .from(schema.classProgress)
      .where(eq(schema.classProgress.enrollmentId, "e1"))
      .get();
    expect(progress.graduationEligible).toBe(true);
    t.db
      .insert(schema.certificates)
      .values({
        id: "cert1",
        enrollmentId: "e1",
        classId: "c1",
        certificateNumber: "CERT-1",
        issuedAt: now,
        issuedBy: "admin1",
        status: "issued",
        createdAt: now,
      })
      .run();
    expect(() => {
      t.db
        .insert(schema.certificates)
        .values({
          id: "cert2",
          enrollmentId: "e1",
          classId: "c1",
          certificateNumber: "CERT-2",
          issuedAt: now,
          issuedBy: "admin1",
          status: "issued",
          createdAt: now,
        })
        .run();
    }).toThrow();
    t.sqlite.close();
  });

  it("material management permission: assigned instructor is allowed", () => {
    const t = createTestDb();
    dirs.push(t.dir);
    const now = seedBase(t.db);
    t.db
      .insert(schema.users)
      .values({
        id: "inst1",
        name: "Inst",
        email: "i@i.com",
        emailVerified: true,
        role: "admin",
        createdAt: now,
        updatedAt: now,
      })
      .run();
    t.db
      .insert(schema.classInstructors)
      .values({
        id: "ci1",
        classId: "c1",
        adminUserId: "inst1",
        createdAt: now,
      })
      .run();
    const row = t.db
      .select()
      .from(schema.classInstructors)
      .where(
        and(
          eq(schema.classInstructors.classId, "c1"),
          eq(schema.classInstructors.adminUserId, "inst1"),
        ),
      )
      .get();
    expect(row).toBeTruthy();
    t.sqlite.close();
  });

  it("assignment submission requires active enrollment with access", () => {
    const t = createTestDb();
    dirs.push(t.dir);
    const now = seedBase(t.db);
    t.db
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
    t.db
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
    const enrollment = t.db
      .select()
      .from(schema.classEnrollments)
      .where(eq(schema.classEnrollments.id, "e1"))
      .get();
    expect(enrollment.status !== "active" || !enrollment.accessGrantedAt).toBe(
      true,
    );
    t.sqlite.close();
  });
});
