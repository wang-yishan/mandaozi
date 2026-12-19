export function clampScore(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function normalizeAssessmentScore(score: number, maxScore: number): number {
  if (maxScore <= 0) return 0;
  return clampScore((score / maxScore) * 100, 0, 100);
}

export function isAssessmentPassed(
  assessment: { passScore: number },
  normalizedScore: number,
): boolean {
  return normalizedScore >= assessment.passScore;
}
