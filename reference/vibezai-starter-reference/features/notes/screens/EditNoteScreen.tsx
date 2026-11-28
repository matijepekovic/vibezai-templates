import { Loaded } from "../../../shared/ui/Loaded";
import { notesApi } from "../api";
import { notesPaths } from "../paths";
import { toNoteDraft } from "./note-draft";
import { NoteForm } from "./NoteForm";
import { NoteMissing } from "./NoteMissing";
import { useNote } from "./use-note";

export function EditNoteScreen() {
  const note = useNote();

  return (
    <Loaded state={note}>
      {(loaded) =>
        loaded ? (
          <NoteForm
            heading="Edit note"
            initial={toNoteDraft(loaded)}
            cancelTo={notesPaths.detail(loaded.id)}
            save={(draft) => notesApi.update(loaded.id, draft)}
          />
        ) : (
          <NoteMissing />
        )
      }
    </Loaded>
  );
}
