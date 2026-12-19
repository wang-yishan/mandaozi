import type { NoteDocument, NoteId } from "../types";

export interface NoteRepository {
  getById(id: NoteId): Promise<NoteDocument | null>;
  save(note: NoteDocument): Promise<void>;
}
