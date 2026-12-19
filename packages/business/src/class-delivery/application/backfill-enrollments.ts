import {
  buildBackfilledEnrollmentRow,
  type LegacyClassStudentRow,
} from "../domain/enrollments";

export interface BackfillEnrollmentsPort {
  listLegacyStudents(): Promise<LegacyClassStudentRow[]>;
  hasEnrollment(input: {
    classId: string;
    studentType: "user" | "intensive_registration";
    userId: string | null;
    intensiveRegistrationId: string | null;
  }): Promise<boolean>;
  insertEnrollment(row: ReturnType<typeof buildBackfilledEnrollmentRow>): Promise<void>;
}

export interface BackfillEnrollmentsDeps {
  ids: { next(prefix: string): string };
  clock: { now(): Date };
}

export async function backfillClassEnrollments(
  port: BackfillEnrollmentsPort,
  deps: BackfillEnrollmentsDeps,
) {
  const students = await port.listLegacyStudents();
  let inserted = 0;
  for (const student of students) {
    const exists = await port.hasEnrollment({
      classId: student.classId,
      studentType: student.studentType,
      userId: student.userId ?? null,
      intensiveRegistrationId: student.intensiveRegistrationId ?? null,
    });
    if (exists) continue;
    const row = buildBackfilledEnrollmentRow({
      student,
      id: deps.ids.next("enr"),
      now: deps.clock.now(),
    });
    await port.insertEnrollment(row);
    inserted++;
  }
  return { scanned: students.length, inserted };
}
