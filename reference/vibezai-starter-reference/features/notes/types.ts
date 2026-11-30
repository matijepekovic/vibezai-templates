/** Types shared by the server and the browser. This file holds no code that runs. */

export interface NoteInput {
  title: string;
  body: string;
}

export interface Note extends NoteInput {
  id: number;
  createdAt: number;
  updatedAt: number;
}

/** What a person typed into the note form, before it is checked. */
export interface NoteDraft {
  title: string;
  body: string;
}

/** One message per field that failed its check. */
export type NoteErrors = Partial<Record<keyof NoteInput, string>>;

export type SaveNoteResult =
  | { ok: true; note: Note }
  | { ok: false; errors: NoteErrors };

/** How the notes logic reads and saves notes. data.ts provides it. */
export interface NotesStore {
  list(): Note[];
  find(id: number): Note | undefined;
  insert(input: NoteInput, now: number): Note;
  update(id: number, input: NoteInput, now: number): Note | undefined;
  remove(id: number): boolean;
}
