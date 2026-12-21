import { scoreQuiz } from "@mandaozi/business/quizzes";
import type { Hsk1ExamQuestion } from "../data/hsk1-mock-exam";

export type ExamStatus = "idle" | "running" | "submitted";

export type ExamState = {
  status: ExamStatus;
  answers: Record<string, string>;
  remainingSeconds: number;
  submittedAtSeconds: number | null;
  autoSubmitted: boolean;
};

export function createExamState(durationSeconds: number): ExamState {
  return {
    status: "idle",
    answers: {},
    remainingSeconds: durationSeconds,
    submittedAtSeconds: null,
    autoSubmitted: false,
  };
}

export function startExam(
  state: ExamState,
  durationSeconds: number,
): ExamState {
  if (state.status !== "idle") return state;
  return {
    ...state,
    status: "running",
    remainingSeconds: durationSeconds,
    answers: {},
    submittedAtSeconds: null,
    autoSubmitted: false,
  };
}

export function answerExam(
  state: ExamState,
  questionId: string,
  optionId: string,
): ExamState {
  if (state.status !== "running") return state;
  return { ...state, answers: { ...state.answers, [questionId]: optionId } };
}

export function tickExam(state: ExamState): ExamState {
  if (state.status !== "running") return state;
  const next = Math.max(0, state.remainingSeconds - 1);
  if (next === 0) {
    return {
      ...state,
      remainingSeconds: 0,
      status: "submitted",
      submittedAtSeconds: 0,
      autoSubmitted: true,
    };
  }
  return { ...state, remainingSeconds: next };
}

export function submitExam(state: ExamState): ExamState {
  if (state.status !== "running") return state;
  return {
    ...state,
    status: "submitted",
    submittedAtSeconds: state.remainingSeconds,
    autoSubmitted: false,
  };
}

export function examScorePercent(
  questions: Hsk1ExamQuestion[],
  state: ExamState,
): number {
  return scoreQuiz(
    questions.map((q) => ({ id: q.id, correctOptionId: q.correctOptionId })),
    { quizId: "hsk1-mock-exam", answers: state.answers },
  );
}

export function examAnsweredCount(state: ExamState): number {
  return Object.keys(state.answers).length;
}

export function examSectionScore(
  questions: Hsk1ExamQuestion[],
  state: ExamState,
  section: Hsk1ExamQuestion["section"],
) {
  const sectionQuestions = questions.filter((q) => q.section === section);
  const correct = sectionQuestions.filter(
    (q) => state.answers[q.id] === q.correctOptionId,
  ).length;
  return { correct, total: sectionQuestions.length };
}

export function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
