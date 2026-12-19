import type { AssessmentAttempt } from "../types";

export function createAttempt(args: {
  id: string;
  userId: string;
  assessmentId: string;
  roadmapId?: string | null;
  nodeId?: string | null;
  idempotencyKey?: string | null;
  now?: Date;
}): AssessmentAttempt {
  const now = args.now ?? new Date();
  return {
    id: args.id,
    userId: args.userId,
    assessmentId: args.assessmentId,
    roadmapId: args.roadmapId ?? null,
    nodeId: args.nodeId ?? null,
    score: null,
    maxScore: null,
    passed: null,
    status: "started",
    idempotencyKey: args.idempotencyKey ?? null,
    startedAt: now,
    submittedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}

export function gradeAttempt(args: {
  attempt: Pick<
    AssessmentAttempt,
    | "id"
    | "userId"
    | "assessmentId"
    | "roadmapId"
    | "nodeId"
    | "idempotencyKey"
    | "startedAt"
    | "createdAt"
  >;
  score: number;
  maxScore: number;
  passed: boolean;
  responseJson?: unknown;
  evaluationJson?: unknown;
  submittedAt: Date;
}): AssessmentAttempt {
  return {
    id: args.attempt.id,
    userId: args.attempt.userId,
    assessmentId: args.attempt.assessmentId,
    roadmapId: args.attempt.roadmapId ?? null,
    nodeId: args.attempt.nodeId ?? null,
    score: args.score,
    maxScore: args.maxScore,
    passed: args.passed,
    status: "graded",
    responseJson: args.responseJson,
    evaluationJson: args.evaluationJson,
    idempotencyKey: args.attempt.idempotencyKey ?? null,
    startedAt: args.attempt.startedAt ?? args.submittedAt,
    submittedAt: args.submittedAt,
    createdAt: args.attempt.createdAt,
    updatedAt: args.submittedAt,
  };
}
