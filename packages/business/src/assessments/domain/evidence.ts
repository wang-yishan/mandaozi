import type { CompetencyEvidence } from "@mandaozi/business/competencies/types";

export function buildAssessmentEvidence(args: {
  userId: string;
  competencyIds: readonly string[] | undefined;
  passed: boolean;
  normalizedScore: number;
  attemptId: string;
  occurredAt: Date;
}): CompetencyEvidence[] {
  const normalized = Math.round(args.normalizedScore * 100) / 100;
  return (args.competencyIds ?? []).map((competencyId) => ({
    userId: args.userId,
    competencyId,
    type: args.passed ? "assessment_passed" : "assessment_failed",
    score: normalized,
    passed: args.passed,
    sourceId: args.attemptId,
    occurredAt: args.occurredAt,
  }));
}
