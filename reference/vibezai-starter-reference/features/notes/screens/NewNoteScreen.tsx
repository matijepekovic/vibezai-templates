import { notesApi } from "../api";
import { notesPaths } from "../paths";
import { EMPTY_NOTE_DRAFT } from "./note-draft";
import { NoteForm } from "./NoteForm";

export function NewNoteScreen() {
  return (
    <NoteForm
      heading="New note"
      initial={EMPTY_NOTE_DRAFT}
      cancelTo={notesPaths.list}
      save={notesApi.create}
    />
  );
}
