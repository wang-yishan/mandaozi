import type { QuizId, QuizQuestion } from "../types";

export interface QuizQuestionReader {
  listQuestions(quizId: QuizId): Promise<QuizQuestion[]>;
}
