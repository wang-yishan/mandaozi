import { buildStudentAssessmentSubmission } from "../domain/assessment-submission";
import { canSubmitAssessment } from "../domain/policies";
import { findOpenClassAssessment } from "../domain/student-delivery";

export interface AssessmentForSubmission {
  id: string;
  classId: string;
  status: string;
}

export interface EnrollmentForSubmission {
  id: string;
}

export interface SubmitStudentAssessmentPorts {
  getEnrollment(
    userId: string,
    classId: string,
  ): Promise<EnrollmentForSubmission | null>;
  listAssessments(classId: string): Promise<AssessmentForSubmission[]>;
  recordSubmission(input: {
    assessmentId: string;
    enrollmentId: string;
    score: number;
    passed: boolean;
    notes: string;
  }): Promise<unknown>;
}

export type SubmitStudentAssessmentResult =
  | { ok: true; value: unknown }
  | {
      ok: false;
      reason:
        | "ACTIVE_ENROLLMENT_REQUIRED"
        | "ASSESSMENT_NOT_FOUND"
        | "ASSESSMENT_NOT_OPEN";
    };

export async function submitStudentAssessmentAttempt(
  ports: SubmitStudentAssessmentPorts,
  input: {
    userId: string;
    classId: string;
    assessmentId: string;
    answer: string;
  },
): Promise<SubmitStudentAssessmentResult> {
  const [enrollment, assessments] = await Promise.all([
    ports.getEnrollment(input.userId, input.classId),
    ports.listAssessments(input.classId),
  ]);
  if (!enrollment) return { ok: false, reason: "ACTIVE_ENROLLMENT_REQUIRED" };

  const assessment = findOpenClassAssessment(assessments, {
    assessmentId: input.assessmentId,
    classId: input.classId,
  });
  if (!assessment) return { ok: false, reason: "ASSESSMENT_NOT_FOUND" };
  if (!canSubmitAssessment(assessment)) {
    return { ok: false, reason: "ASSESSMENT_NOT_OPEN" };
  }

  const value = await ports.recordSubmission(
    buildStudentAssessmentSubmission({
      assessmentId: input.assessmentId,
      enrollmentId: enrollment.id,
      answer: input.answer,
    }),
  );
  return { ok: true, value };
}
