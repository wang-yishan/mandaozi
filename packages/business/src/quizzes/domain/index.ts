import type { QuizQuestion, QuizSubmission } from "../types";

export function scoreQuiz(
  questions: QuizQuestion[],
  submission: QuizSubmission,
): number {
  if (questions.length === 0) return 0;
  const correct = questions.filter(
    (q) => submission.answers[q.id] === q.correctOptionId,
  ).length;
  return Math.round((correct / questions.length) * 100);
}
