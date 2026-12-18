import type { AssignmentCreateInput } from "./schema";

export interface AssignmentCreateCommand extends AssignmentCreateInput {
  createdBy: string;
}

export function buildAssignmentCreateCommand(
  input: AssignmentCreateInput & { createdBy: string },
): AssignmentCreateCommand {
  return { ...input, createdBy: input.createdBy };
}

export interface AssignmentRowInput
  extends Omit<AssignmentCreateInput, "status"> {
  createdBy: string;
  status?: string;
}

export function buildAssignmentRow(
  input: AssignmentRowInput & { id: string; now: Date },
) {
  return {
    id: input.id,
    classId: input.classId,
    lessonId: input.lessonId ?? null,
    sessionId: input.sessionId ?? null,
    title: input.title.trim(),
    instructions: input.instructions ?? "",
    dueAt: input.dueAt ? new Date(input.dueAt) : null,
    maxScore: input.maxScore ?? null,
    status: input.status ?? "draft",
    createdBy: input.createdBy,
    createdAt: input.now,
    updatedAt: input.now,
  };
}

export function buildAssignmentStatusPatch(input: {
  status: "draft" | "published" | "closed";
  now: Date;
}) {
  return { status: input.status, updatedAt: input.now };
}
