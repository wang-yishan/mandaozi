import type { Hsk1ReadingQuestion } from "../data/hsk1-exercises";

export type ReadingState = {
  index: number;
  selectedValue: string | null;
  answers: Array<{ questionId: string; selectedValue: string; correct: boolean }>;
};

export function createReadingState(): ReadingState {
  return { index: 0, selectedValue: null, answers: [] };
}

export function currentReadingQuestion(
  questions: Hsk1ReadingQuestion[],
  state: ReadingState,
): Hsk1ReadingQuestion | null {
  return questions[state.index] ?? null;
}

export function isReadingAnswered(state: ReadingState): boolean {
  return state.selectedValue !== null;
}

export function isReadingCorrect(
  question: Hsk1ReadingQuestion | null,
  state: ReadingState,
): boolean {
  if (!question || state.selectedValue === null) return false;
  return state.selectedValue === question.correctAnswer;
}

export function answerReading(
  state: ReadingState,
  question: Hsk1ReadingQuestion | null,
  selectedValue: string,
): ReadingState {
  if (!question || state.selectedValue !== null) return state;
  const correct = selectedValue === question.correctAnswer;
  return {
    ...state,
    selectedValue,
    answers: [
      ...state.answers,
      { questionId: question.id, selectedValue, correct },
    ],
  };
}

export function nextReading(state: ReadingState): ReadingState {
  if (state.selectedValue === null) return state;
  return { index: state.index + 1, selectedValue: null, answers: state.answers };
}

export function readingScore(state: ReadingState) {
  const correct = state.answers.filter((a) => a.correct).length;
  return { correct, total: state.answers.length };
}

export function isReadingComplete(state: ReadingState, total: number): boolean {
  return state.index >= total;
}
