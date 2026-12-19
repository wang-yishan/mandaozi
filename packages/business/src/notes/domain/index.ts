import type { NoteDocument } from "../types";

export function canEditNote(note: NoteDocument, userId: string): boolean {
  return note.ownerId === userId;
}
