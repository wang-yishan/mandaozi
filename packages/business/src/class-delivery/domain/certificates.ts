export function canIssueCertificate(
  progress: {
    graduationEligible: boolean;
  } | null,
): boolean {
  return !!progress?.graduationEligible;
}

export function buildCertificateNumber(nowMs: number, random: string): string {
  return `CERT-${nowMs}-${random.toUpperCase()}`;
}

export function buildCertificateRow(input: {
  id: string;
  enrollmentId: string;
  classId: string;
  issuedBy: string;
  now: Date;
  certificateNumber: string;
}) {
  return {
    id: input.id,
    enrollmentId: input.enrollmentId,
    classId: input.classId,
    certificateNumber: input.certificateNumber,
    issuedAt: input.now,
    issuedBy: input.issuedBy,
    fileUrl: null,
    storageKey: null,
    status: "issued",
    createdAt: input.now,
  };
}

export function buildClassCompletionRow(input: {
  id: string;
  classId: string;
  enrollmentId: string;
  completedBy: string;
  now: Date;
}) {
  return {
    id: input.id,
    classId: input.classId,
    enrollmentId: input.enrollmentId,
    completedAt: input.now,
    completedBy: input.completedBy,
    status: "completed",
  };
}

export function buildEnrollmentCompletionPatch(input: { now: Date }) {
  return {
    status: "completed" as const,
    completedAt: input.now,
    updatedAt: input.now,
  };
}
