import type {
  AssessmentAttempt,
  AssessmentAttemptStore,
} from "@mandaozi/business/assessments";

/**
 * Mobile scaffold composition example: in-memory assessment attempt store.
 * Replace with SQLite/remote adapter when mobile assessment feature lands.
 */
export function createMobileMemoryAssessmentAttemptStore(
  seed: AssessmentAttempt[] = [],
): AssessmentAttemptStore {
  const rows = new Map<string, AssessmentAttempt>(seed.map((row) => [row.id, row]));

  return {
    async getById(id) {
      return rows.get(id) ?? null;
    },
    async findByIdempotency(key) {
      for (const row of rows.values()) {
        if (
          row.userId === key.userId &&
          row.assessmentId === key.assessmentId &&
          row.idempotencyKey === key.idempotencyKey
        ) {
          return row;
        }
      }
      return null;
    },
    async save(attempt) {
      rows.set(attempt.id, attempt);
    },
  };
}
