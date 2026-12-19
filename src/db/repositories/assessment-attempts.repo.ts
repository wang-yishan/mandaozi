import { and, eq } from "drizzle-orm";
import { submitAssessment } from "@mandaozi/business/assessments";
import type {
  AssessmentAttempt,
  AssessmentAttemptStore,
  AssessmentDef,
  Clock,
  SubmitAssessmentUseCaseResult,
} from "@mandaozi/business/assessments";
import { db } from "../index";
import { userAssessmentAttempts } from "../schema";
import { applyAndPersistCompetencyEvidenceBatch } from "./competency-mastery.repo";

function toDomain(
  row: typeof userAssessmentAttempts.$inferSelect,
): AssessmentAttempt {
  return {
    id: row.id,
    userId: row.userId,
    assessmentId: row.assessmentId,
    roadmapId: row.roadmapId,
    nodeId: row.nodeId,
    score: row.score,
    maxScore: row.maxScore,
    passed: row.passed,
    status: row.status as AssessmentAttempt["status"],
    responseJson: row.responseJson,
    evaluationJson: row.evaluationJson,
    idempotencyKey: row.idempotencyKey,
    startedAt: row.startedAt,
    submittedAt: row.submittedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function getAssessmentAttemptById(
  id: string,
): Promise<AssessmentAttempt | null> {
  const row = await db
    .select()
    .from(userAssessmentAttempts)
    .where(eq(userAssessmentAttempts.id, id))
    .get();
  return row ? toDomain(row) : null;
}

export async function getAssessmentAttemptByIdempotency(args: {
  userId: string;
  assessmentId: string;
  idempotencyKey: string;
}): Promise<AssessmentAttempt | null> {
  const row = await db
    .select()
    .from(userAssessmentAttempts)
    .where(
      and(
        eq(userAssessmentAttempts.userId, args.userId),
        eq(userAssessmentAttempts.assessmentId, args.assessmentId),
        eq(userAssessmentAttempts.idempotencyKey, args.idempotencyKey),
      ),
    )
    .get();
  return row ? toDomain(row) : null;
}

export async function listUserAssessmentAttempts(args: {
  userId: string;
  roadmapId?: string;
  nodeId?: string;
  limit?: number;
}): Promise<AssessmentAttempt[]> {
  const conditions = [eq(userAssessmentAttempts.userId, args.userId)];
  if (args.roadmapId)
    conditions.push(eq(userAssessmentAttempts.roadmapId, args.roadmapId));
  if (args.nodeId) conditions.push(eq(userAssessmentAttempts.nodeId, args.nodeId));
  const rows = await db
    .select()
    .from(userAssessmentAttempts)
    .where(and(...conditions))
    .all();
  return rows.map(toDomain).slice(0, args.limit ?? 50);
}

function createDrizzleAssessmentAttemptStore(): AssessmentAttemptStore {
  return {
    async getById(id) {
      return getAssessmentAttemptById(id);
    },
    async findByIdempotency(key) {
      return getAssessmentAttemptByIdempotency(key);
    },
    async save(attempt) {
      await db.transaction(async (tx: any) => {
        await tx
          .insert(userAssessmentAttempts)
          .values({
            id: attempt.id,
            userId: attempt.userId,
            assessmentId: attempt.assessmentId,
            roadmapId: attempt.roadmapId ?? null,
            nodeId: attempt.nodeId ?? null,
            score: attempt.score ?? null,
            maxScore: attempt.maxScore ?? null,
            passed: attempt.passed ?? null,
            status: attempt.status,
            responseJson: attempt.responseJson ?? null,
            evaluationJson: attempt.evaluationJson ?? null,
            idempotencyKey: attempt.idempotencyKey ?? null,
            startedAt: attempt.startedAt ?? attempt.submittedAt ?? attempt.createdAt,
            submittedAt: attempt.submittedAt ?? null,
            createdAt: attempt.createdAt,
            updatedAt: attempt.updatedAt,
          })
          .run();
      });
    },
  };
}

const systemClock: Clock = { now: () => new Date() };

export async function submitAndPersistAssessmentAttempt(args: {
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
}): Promise<SubmitAssessmentUseCaseResult> {
  const store = createDrizzleAssessmentAttemptStore();
  const result = await submitAssessment(
    { store, clock: systemClock },
    {
      attemptId: args.attemptId,
      userId: args.userId,
      assessment: args.assessment,
      roadmapId: args.roadmapId,
      nodeId: args.nodeId,
      score: args.score,
      maxScore: args.maxScore,
      responseJson: args.responseJson,
      evaluationJson: args.evaluationJson,
      idempotencyKey: args.idempotencyKey,
      submittedAt: args.submittedAt,
    },
  );

  // Persist emitted competency evidence (lesson completion != mastery; assessment evidence does).
  if (!result.idempotentReplay && result.evidence.length > 0) {
    await applyAndPersistCompetencyEvidenceBatch(result.evidence);
  }

  return result;
}
