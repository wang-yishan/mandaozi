export function isAssignmentOpen(status: string): boolean {
  return status === "published";
}

export function isSubmissionLate(input: {
  submittedAt: Date;
  dueAt: Date | null | undefined;
}): boolean {
  if (!input.dueAt) return false;
  return input.submittedAt.getTime() > new Date(input.dueAt).getTime();
}

export function submissionStatusFor(input: {
  submittedAt: Date;
  dueAt: Date | null | undefined;
}): "late" | "submitted" {
  return isSubmissionLate(input) ? "late" : "submitted";
}

export function buildAssignmentSubmissionRow(input: {
  id: string;
  assignmentId: string;
  enrollmentId: string;
  content?: string | null;
  fileUrl?: string | null;
  storageKey?: string | null;
  submittedAt: Date;
  dueAt: Date | null | undefined;
}) {
  return {
    id: input.id,
    assignmentId: input.assignmentId,
    enrollmentId: input.enrollmentId,
    content: input.content ?? null,
    fileUrl: input.fileUrl ?? null,
    storageKey: input.storageKey ?? null,
    submittedAt: input.submittedAt,
    status: submissionStatusFor({
      submittedAt: input.submittedAt,
      dueAt: input.dueAt,
    }),
    score: null,
    feedback: null,
    reviewedBy: null,
    reviewedAt: null,
    createdAt: input.submittedAt,
    updatedAt: input.submittedAt,
  };
}

export function buildAssignmentSubmissionPatch(input: {
  content?: string | null;
  fileUrl?: string | null;
  submittedAt: Date;
  dueAt: Date | null | undefined;
}) {
  return {
    content: input.content ?? null,
    fileUrl: input.fileUrl ?? null,
    submittedAt: input.submittedAt,
    status: submissionStatusFor({
      submittedAt: input.submittedAt,
      dueAt: input.dueAt,
    }),
    updatedAt: input.submittedAt,
  };
}

export function buildSubmissionReviewPatch(input: {
  score?: number | null;
  feedback?: string | null;
  reviewedBy: string;
  status?: "reviewed" | "returned";
  now: Date;
}) {
  return {
    score: input.score ?? null,
    feedback: input.feedback ?? null,
    reviewedBy: input.reviewedBy,
    reviewedAt: input.now,
    status: input.status ?? "reviewed",
    updatedAt: input.now,
  };
}
