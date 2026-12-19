import type { ClassStatus } from "../types";

export function canEditClass(status: ClassStatus): boolean {
  return status !== "archived";
}

export function canArchiveClass(status: ClassStatus): boolean {
  return status !== "archived";
}

export function assertClassEditable(status: ClassStatus): void {
  if (!canEditClass(status)) {
    throw new Error("Archived class cannot be edited");
  }
}
