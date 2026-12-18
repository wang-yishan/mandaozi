import type { ListeningQuestion } from "./questions";

export type ListeningFeedback = "correct" | "incorrect" | null;

export type ListeningDrillState = {
  seed: number;
  index: number;
  selected: string | null;
  correctCount: number;
  answeredCount: number;
};

export function createDrillState(seed = 1): ListeningDrillState {
  return { seed, index: 0, selected: null, correctCount: 0, answeredCount: 0 };
}

export function isAnswered(state: ListeningDrillState): boolean {
  return state.selected !== null;
}

export function isCorrect(
  state: ListeningDrillState,
  question: ListeningQuestion | null,
): boolean {
  return state.selected !== null && question?.char === state.selected;
}

export function getFeedback(
  state: ListeningDrillState,
  question: ListeningQuestion | null,
): ListeningFeedback {
  if (state.selected === null) return null;
  return isCorrect(state, question) ? "correct" : "incorrect";
}

export function selectAnswer(
  state: ListeningDrillState,
  question: ListeningQuestion | null,
  option: string,
): ListeningDrillState {
  if (!question || state.selected !== null) return state;
  const correct = option === question.char;
  return {
    ...state,
    selected: option,
    answeredCount: state.answeredCount + 1,
    correctCount: state.correctCount + (correct ? 1 : 0),
  };
}

export function advanceQuestion(
  state: ListeningDrillState,
): ListeningDrillState {
  if (state.selected === null) return state;
  return { ...state, index: state.index + 1, selected: null };
}

export function newRound(state: ListeningDrillState): ListeningDrillState {
  return createDrillState(state.seed + 1);
}

export function isComplete(index: number, total: number): boolean {
  return index >= total;
}

export function getScore(state: ListeningDrillState) {
  return {
    correctCount: state.correctCount,
    answeredCount: state.answeredCount,
  };
}
