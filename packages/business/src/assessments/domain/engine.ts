import type {
  AssessmentAttempt,
  AssessmentDef,
  SubmitAssessmentInput,
  SubmitAssessmentResult,
} from "../types";
import { gradeAttempt } from "./attempt-factory";
import { buildAssessmentEvidence } from "./evidence";
import {
  clampScore,
  isAssessmentPassed,
  normalizeAssessmentScore,
} from "./scoring";

export { createAttempt } from "./attempt-factory";
export { clampScore, isAssessmentPassed, normalizeAssessmentScore };

/**
 * Server/domain-authoritative submission evaluation for auto-gradable assessments.
 * Emits competency evidence; lesson completion is NOT mastery - assessment evidence is.
 */
export function submitAssessmentAttempt(
  input: SubmitAssessmentInput,
): SubmitAssessmentResult {
  const submittedAt = input.submittedAt ?? new Date();
  const maxScore = input.maxScore ?? input.assessment.maxScore;
  const rawScore = clampScore(input.score, 0, maxScore);
  const normalized = normalizeAssessmentScore(rawScore, maxScore);
  const passed = isAssessmentPassed(input.assessment, normalized);

  const attempt: AssessmentAttempt = gradeAttempt({
    attempt: {
      id: input.attemptId,
      userId: input.userId,
      assessmentId: input.assessment.id,
      roadmapId: input.roadmapId ?? null,
      nodeId: input.nodeId ?? null,
      idempotencyKey: input.idempotencyKey ?? null,
      startedAt: submittedAt,
      createdAt: submittedAt,
    },
    score: rawScore,
    maxScore,
    passed,
    responseJson: input.responseJson,
    evaluationJson: {
      ...(typeof input.evaluationJson === "object" && input.evaluationJson
        ? (input.evaluationJson as Record<string, unknown>)
        : {}),
      normalizedScore: normalized,
      passScore: input.assessment.passScore,
    },
    submittedAt,
  });

  const evidence = buildAssessmentEvidence({
    userId: input.userId,
    competencyIds: input.assessment.competencyIds,
    passed,
    normalizedScore: normalized,
    attemptId: attempt.id,
    occurredAt: submittedAt,
  });

  return { attempt, evidence };
}
