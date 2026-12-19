import { createAttempt } from "../domain/attempt-factory";
import type { AssessmentAttemptStore, Clock } from "../ports";
import type { StartAssessmentCommand, StartAssessmentResult } from "../types";

export interface StartAssessmentDeps {
  store: AssessmentAttemptStore;
  clock: Clock;
}

/**
 * Application use case: start an assessment attempt.
 * Idempotent when idempotencyKey is provided and an existing attempt exists.
 */
export async function startAssessment(
  deps: StartAssessmentDeps,
  command: StartAssessmentCommand,
): Promise<StartAssessmentResult> {
  if (command.idempotencyKey) {
    const existing = await deps.store.findByIdempotency({
      userId: command.userId,
      assessmentId: command.assessmentId,
      idempotencyKey: command.idempotencyKey,
    });
    if (existing) {
      return { attempt: existing, idempotentReplay: true };
    }
  }

  const attempt = createAttempt({
    id: command.attemptId,
    userId: command.userId,
    assessmentId: command.assessmentId,
    roadmapId: command.roadmapId,
    nodeId: command.nodeId,
    idempotencyKey: command.idempotencyKey,
    now: deps.clock.now(),
  });

  await deps.store.save(attempt);
  return { attempt, idempotentReplay: false };
}
