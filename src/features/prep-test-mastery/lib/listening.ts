import type { Hsk1ListeningQuestion } from "../data/hsk1-exercises";

export type ListeningState = {
  index: number;
  selectedHanzi: string | null;
  answers: Array<{ questionId: string; selectedHanzi: string; correct: boolean }>;
};

export function createListeningState(): ListeningState {
  return { index: 0, selectedHanzi: null, answers: [] };
}

export function currentListeningQuestion(
  questions: Hsk1ListeningQuestion[],
  state: ListeningState,
): Hsk1ListeningQuestion | null {
  return questions[state.index] ?? null;
}

export function isListeningAnswered(state: ListeningState): boolean {
  return state.selectedHanzi !== null;
}

export function isListeningCorrect(
  question: Hsk1ListeningQuestion | null,
  state: ListeningState,
): boolean {
  if (!question || state.selectedHanzi === null) return false;
  return state.selectedHanzi === question.hanzi;
}

export function answerListening(
  state: ListeningState,
  question: Hsk1ListeningQuestion | null,
  selectedHanzi: string,
): ListeningState {
  if (!question || state.selectedHanzi !== null) return state;
  const correct = selectedHanzi === question.hanzi;
  return {
    ...state,
    selectedHanzi,
    answers: [
      ...state.answers,
      { questionId: question.id, selectedHanzi, correct },
    ],
  };
}

export function nextListening(state: ListeningState): ListeningState {
  if (state.selectedHanzi === null) return state;
  return { index: state.index + 1, selectedHanzi: null, answers: state.answers };
}

export function listeningScore(state: ListeningState) {
  const correct = state.answers.filter((a) => a.correct).length;
  return { correct, total: state.answers.length };
}

export function isListeningComplete(
  state: ListeningState,
  total: number,
): boolean {
  return state.index >= total;
}
