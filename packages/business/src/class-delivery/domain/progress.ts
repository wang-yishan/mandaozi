export interface GraduationEligibilityInput {
  attendanceRate: number;
  assignmentCompletionRate: number;
  assessmentScore: number;
  minAttendanceRate: number;
  minAssignmentCompletion: number;
  minAssessmentScore: number;
}

/** Pure domain rule: graduation eligibility based on configured thresholds. */
export function isGraduationEligible(
  input: GraduationEligibilityInput,
): boolean {
  return (
    input.attendanceRate >= input.minAttendanceRate &&
    input.assignmentCompletionRate >= input.minAssignmentCompletion &&
    input.assessmentScore >= input.minAssessmentScore
  );
}

/** Rate as rounded percent; defaults to 100 when there is nothing to track. */
export function completionRate(
  completed: number,
  total: number,
  defaultWhenEmpty = 100,
): number {
  if (total <= 0) return defaultWhenEmpty;
  return Math.round((completed / total) * 100);
}

/** Arithmetic mean rounded to nearest integer; defaults when empty. */
export function averagePercent(
  values: readonly number[],
  defaultWhenEmpty = 100,
): number {
  if (values.length === 0) return defaultWhenEmpty;
  const sum = values.reduce((acc, value) => acc + value, 0);
  return Math.round(sum / values.length);
}

/** Overall class progress is the mean of the three tracked rates. */
export function overallProgressRate(input: {
  attendanceRate: number;
  assignmentCompletionRate: number;
  assessmentScore: number;
}): number {
  return Math.round(
    (input.attendanceRate +
      input.assignmentCompletionRate +
      input.assessmentScore) /
      3,
  );
}

export type AttendanceStatus =
  | "present"
  | "late"
  | "excused"
  | "absent"
  | string;

export function countsAsPresent(status: AttendanceStatus): boolean {
  return status === "present" || status === "late" || status === "excused";
}
