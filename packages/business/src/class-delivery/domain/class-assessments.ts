import type { ClassAssessmentCreateInput } from "./schema";

export function buildClassAssessmentCommand(input: ClassAssessmentCreateInput) {
  return {
    classId: input.classId,
    title: input.title,
    type: input.type,
    maxScore: input.maxScore,
    weight: input.weight,
    status: input.status,
  };
}

export interface ClassAssessmentRowInput {
  classId: string;
  title: string;
  type?: string;
  maxScore?: number;
  weight?: number;
  status?: string;
}

export function buildClassAssessmentRow(
  input: ClassAssessmentRowInput & { id: string; now: Date },
) {
  return {
    id: input.id,
    classId: input.classId,
    title: input.title.trim(),
    type: input.type ?? "quiz",
    maxScore: input.maxScore ?? 100,
    weight: input.weight ?? 1,
    status: input.status ?? "draft",
    createdAt: input.now,
    updatedAt: input.now,
  };
}
