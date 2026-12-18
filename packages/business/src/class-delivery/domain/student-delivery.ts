export interface EnrollmentRef {
  id: string;
}

export interface CertificateRef {
  enrollmentId: string;
}

export function findEnrollmentCertificate<T extends CertificateRef>(
  certificates: readonly T[],
  enrollment: EnrollmentRef | null | undefined,
): T | null {
  if (!enrollment) return null;
  return certificates.find((c) => c.enrollmentId === enrollment.id) ?? null;
}

export interface ClassAssessmentRef {
  id: string;
  classId: string;
  status: string;
}

export function findOpenClassAssessment<T extends ClassAssessmentRef>(
  assessments: readonly T[],
  input: { assessmentId: string; classId: string },
): T | null {
  return (
    assessments.find(
      (a) => a.id === input.assessmentId && a.classId === input.classId,
    ) ?? null
  );
}

export interface StudentClassDeliveryInput<
  TClass,
  TEnrollment,
  TProgress,
  TCertificate,
  TSession,
  TMaterial,
  TAssignment,
  TAssessment,
  TAssessmentResult,
> {
  classDetail: TClass;
  enrollment: TEnrollment | null;
  progress: TProgress | null;
  certificates: readonly TCertificate[];
  sessions: readonly TSession[];
  materials: readonly TMaterial[];
  assignments: readonly TAssignment[];
  assessments: readonly TAssessment[];
  assessmentResults: readonly TAssessmentResult[];
}

export function buildStudentClassDeliveryView<
  TClass,
  TEnrollment extends EnrollmentRef,
  TProgress,
  TCertificate extends CertificateRef,
  TSession,
  TMaterial,
  TAssignment extends { status: string },
  TAssessment extends { status: string },
  TAssessmentResult,
>(
  input: StudentClassDeliveryInput<
    TClass,
    TEnrollment,
    TProgress,
    TCertificate,
    TSession,
    TMaterial,
    TAssignment,
    TAssessment,
    TAssessmentResult
  >,
) {
  return {
    class: input.classDetail,
    enrollment: input.enrollment,
    progress: input.progress,
    certificate: findEnrollmentCertificate(
      input.certificates,
      input.enrollment,
    ),
    sessions: input.sessions,
    materials: input.materials,
    assignments: input.assignments.filter((a) => a.status === "published"),
    assessments: input.assessments.filter((a) => a.status === "published"),
    assessmentResults: input.assessmentResults,
  };
}
