import { submitAssessmentAttempt } from "../domain/engine";
import type { AssessmentAttemptStore, Clock } from "../ports";
import type {
  SubmitAssessmentCommand,
  SubmitAssessmentUseCaseResult,
} from "../types";

export interface SubmitAssessmentDeps {
  store: AssessmentAttemptStore;
  clock: Clock;
}

/**
 * Application use case: submit and grade an assessment attempt.
 * - Idempotent replay when the same (user, assessment, idempotencyKey) was already persisted.
 * - Domain evaluation is pure (submitAssessmentAttempt); persistence is delegated to port.
 */
export async function submitAssessment(
  deps: SubmitAssessmentDeps,
  command: SubmitAssessmentCommand,
): Promise<SubmitAssessmentUseCaseResult> {
  if (command.idempotencyKey) {
    const existing = await deps.store.findByIdempotency({
      userId: command.userId,
      assessmentId: command.assessment.id,
      idempotencyKey: command.idempotencyKey,
    });
    if (existing) {
      return {
        attempt: existing,
        evidence: [],
        idempotentReplay: true,
      };
    }
  }

  const result = submitAssessmentAttempt({
    ...command,
    submittedAt: command.submittedAt ?? deps.clock.now(),
  });

  await deps.store.save(result.attempt);

  return {
    ...result,
    idempotentReplay: false,
  };
}
