import { useNavigate } from "react-router";
import { formatDate } from "../../../shared/client/format";
import { Button } from "../../../shared/ui/Button";
import { ButtonLink } from "../../../shared/ui/ButtonLink";
import { DetailList, type Detail } from "../../../shared/ui/DetailList";
import { Loaded } from "../../../shared/ui/Loaded";
import { PageHeader } from "../../../shared/ui/PageHeader";
import { notesApi } from "../api";
import { noteLabels } from "../labels";
import { notesPaths } from "../paths";
import type { Note } from "../types";
import { NoteMissing } from "./NoteMissing";
import { useNote } from "./use-note";

export function NoteDetailScreen() {
  const note = useNote();

  return (
    <Loaded state={note}>
      {(loaded) => (loaded ? <NoteDetail note={loaded} /> : <NoteMissing />)}
    </Loaded>
  );
}

function NoteDetail({ note }: { note: Note }) {
  const navigate = useNavigate();

  async function remove() {
    await notesApi.remove(note.id);
    navigate(notesPaths.list);
  }

  const actions = (
    <>
      <ButtonLink to={notesPaths.edit(note.id)}>Edit</ButtonLink>
      <Button kind="danger" onClick={remove}>
        Delete
      </Button>
    </>
  );

  return (
    <>
      <PageHeader title={note.title} actions={actions} />
      <p className="meta">
        Updated <time>{formatDate(note.updatedAt)}</time>
      </p>
      <DetailList details={toNoteDetails(note)} />
      <ButtonLink to={notesPaths.list}>All notes</ButtonLink>
    </>
  );
}

/** Every value of a note below its heading, with its label. */
function toNoteDetails(note: Note): Detail[] {
  return [
    { label: noteLabels.body, value: note.body },
  ];
}
