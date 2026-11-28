import type { Note, NoteDraft } from "../types";

/** The form's values before the person types anything. */
export const EMPTY_NOTE_DRAFT: NoteDraft = {
  title: "",
  body: "",
};

/** Turns a saved note back into what the form shows, ready to edit. */
export function toNoteDraft(note: Note): NoteDraft {
  return {
    title: note.title,
    body: note.body,
  };
}
