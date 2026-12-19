export type QuizId = string;

export type QuizQuestion = {
  id: string;
  correctOptionId: string;
};

export type QuizSubmission = {
  quizId: QuizId;
  answers: Record<string, string>;
};
