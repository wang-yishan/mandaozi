import type { AssessmentAttempt, AssessmentDef } from "./assessment";
import type { SubmitAssessmentResult } from "./assessment";

export interface StartAssessmentCommand {
  attemptId: string;
  userId: string;
  assessmentId: string;
  roadmapId?: string | null;
  nodeId?: string | null;
  idempotencyKey?: string | null;
}

export interface StartAssessmentResult {
  attempt: AssessmentAttempt;
  idempotentReplay: boolean;
}

export interface SubmitAssessmentCommand {
  attemptId: string;
  userId: string;
  assessment: AssessmentDef;
  roadmapId?: string | null;
  nodeId?: string | null;
  score: number;
  maxScore?: number;
  responseJson?: unknown;
  evaluationJson?: unknown;
  idempotencyKey?: string | null;
  submittedAt?: Date;
}

export interface SubmitAssessmentUseCaseResult extends SubmitAssessmentResult {
  idempotentReplay: boolean;
}
