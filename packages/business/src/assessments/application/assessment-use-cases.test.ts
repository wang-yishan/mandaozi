import { describe, expect, it } from "bun:test";
import type { AssessmentAttemptStore, Clock } from "../ports";
import type { AssessmentAttempt } from "../types";
import { startAssessment } from "./start-assessment";
import { submitAssessment } from "./submit-assessment";

function memoryStore(seed: AssessmentAttempt[] = []) {
  const rows = new Map<string, AssessmentAttempt>(seed.map((r) => [r.id, r]));
  const store: AssessmentAttemptStore = {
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
  return { store, rows };
}

const fixedClock: Clock = { now: () => new Date("2026-01-01T00:00:00Z") };

const assessment = {
  id: "asm-1",
  title: "Quiz",
  kind: "quiz" as const,
  mode: "auto" as const,
  maxScore: 100,
  passScore: 70,
  competencyIds: ["cmp-1"],
};

describe("assessment use cases", () => {
  it("starts an attempt and is idempotent by key", async () => {
    const { store, rows } = memoryStore();

    const first = await startAssessment(
      { store, clock: fixedClock },
      {
        attemptId: "att-1",
        userId: "u1",
        assessmentId: "asm-1",
        idempotencyKey: "k1",
      },
    );
    const second = await startAssessment(
      { store, clock: fixedClock },
      {
        attemptId: "att-2",
        userId: "u1",
        assessmentId: "asm-1",
        idempotencyKey: "k1",
      },
    );

    expect(first.idempotentReplay).toBe(false);
    expect(first.attempt.status).toBe("started");
    expect(second.idempotentReplay).toBe(true);
    expect(second.attempt.id).toBe("att-1");
    expect(rows.size).toBe(1);
  });

  it("submits, grades, persists attempt and returns evidence", async () => {
    const { store, rows } = memoryStore();

    const result = await submitAssessment(
      { store, clock: fixedClock },
      {
        attemptId: "att-1",
        userId: "u1",
        assessment,
        score: 85,
        idempotencyKey: "k-submit",
      },
    );

    expect(result.idempotentReplay).toBe(false);
    expect(result.attempt.status).toBe("graded");
    expect(result.attempt.passed).toBe(true);
    expect(result.evidence[0]?.type).toBe("assessment_passed");
    expect(rows.get("att-1")?.status).toBe("graded");
  });

  it("replays idempotent submit without duplicating evidence", async () => {
    const { store } = memoryStore();

    const first = await submitAssessment(
      { store, clock: fixedClock },
      {
        attemptId: "att-1",
        userId: "u1",
        assessment,
        score: 85,
        idempotencyKey: "k-submit",
      },
    );
    const second = await submitAssessment(
      { store, clock: fixedClock },
      {
        attemptId: "att-2",
        userId: "u1",
        assessment,
        score: 10,
        idempotencyKey: "k-submit",
      },
    );

    expect(first.idempotentReplay).toBe(false);
    expect(second.idempotentReplay).toBe(true);
    expect(second.attempt.id).toBe("att-1");
    expect(second.attempt.passed).toBe(true);
    expect(second.evidence).toHaveLength(0);
  });
});
