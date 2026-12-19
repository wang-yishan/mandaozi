import type { AssessmentAttempt, SubmitAssessmentResult } from "../types";

export interface AssessmentAttemptIdempotencyKey {
  userId: string;
  assessmentId: string;
  idempotencyKey: string;
}

/** Port: assessment attempt persistence boundary. */
export interface AssessmentAttemptStore {
  getById(id: string): Promise<AssessmentAttempt | null>;
  findByIdempotency(
    key: AssessmentAttemptIdempotencyKey,
  ): Promise<AssessmentAttempt | null>;
  save(attempt: AssessmentAttempt): Promise<void>;
}

/** Port: id generation for new attempts (injectable for tests/mobile). */
export interface IdGenerator {
  next(): string;
}

/** Port: clock for deterministic domain tests. */
export interface Clock {
  now(): Date;
}

/** Application-level result contract for submission orchestration. */
export type AssessmentSubmissionResult = SubmitAssessmentResult;
