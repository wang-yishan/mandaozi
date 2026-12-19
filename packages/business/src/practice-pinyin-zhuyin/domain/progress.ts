import type {
  IncorrectAnswer,
  LessonProgress,
  Mastery,
  PhonicsScope,
} from "../types";
import { masteryFromAccuracy } from "./engine";

export function createLessonProgress(): LessonProgress {
  return {
    status: "not-started",
    bestScore: 0,
    lastScore: 0,
    accuracy: 0,
    attempts: 0,
    mastery: "new",
    incorrectExerciseIds: [],
  };
}

export function updateLessonProgress(
  prev: LessonProgress | undefined,
  accuracy: number,
  score: number,
  incorrectExerciseIds: string[],
  now: () => string = () => new Date().toISOString(),
): LessonProgress {
  const base = prev ?? createLessonProgress();
  const attempts = base.attempts + 1;
  const bestScore = Math.max(base.bestScore, score);
  const lastScore = score;
  const nextAccuracy = Math.round(
    (base.accuracy * base.attempts + accuracy) / attempts,
  );
  const mastery: Mastery = masteryFromAccuracy(nextAccuracy, attempts);
  const status = accuracy >= 70 ? "completed" : "in-progress";
  return {
    status,
    bestScore,
    lastScore,
    accuracy: nextAccuracy,
    attempts,
    completedAt: status === "completed" ? now() : base.completedAt,
    mastery,
    incorrectExerciseIds,
  };
}

export type BuildIncorrectAnswersDeps = {
  now?: () => string;
  createId?: () => string;
};

export function buildIncorrectAnswers(
  args: {
    scope: PhonicsScope;
    lessonId: string;
    incorrectExerciseIds: string[];
    answerTextByExercise: Record<string, string>;
    promptByExercise: Record<string, string>;
    correctByExercise: Record<string, string>;
  },
  deps: BuildIncorrectAnswersDeps = {},
): IncorrectAnswer[] {
  const now = deps.now ?? (() => new Date().toISOString());
  const createId =
    deps.createId ?? (() => Math.random().toString(36).slice(2, 8));
  const createdAt = now();
  return args.incorrectExerciseIds.map((exerciseId) => ({
    id: `${args.lessonId}:${exerciseId}:${createdAt}:${createId()}`,
    scope: args.scope,
    lessonId: args.lessonId,
    exerciseId,
    prompt: args.promptByExercise[exerciseId] ?? exerciseId,
    correctAnswer: args.correctByExercise[exerciseId] ?? "",
    userAnswer: args.answerTextByExercise[exerciseId] ?? "",
    createdAt,
    resolved: false,
  }));
}
