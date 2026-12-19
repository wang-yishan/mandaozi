export type NoteId = string;

export type NoteDocument = {
  id: NoteId;
  ownerId: string;
  title: string;
  content: string;
  updatedAt: string;
};
