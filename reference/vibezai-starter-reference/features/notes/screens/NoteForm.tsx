import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { Button } from "../../../shared/ui/Button";
import { ButtonLink } from "../../../shared/ui/ButtonLink";
import { FormFields, type FormField } from "../../../shared/ui/FormFields";
import { PageHeader } from "../../../shared/ui/PageHeader";
import { noteLabels } from "../labels";
import { notesPaths } from "../paths";
import type { NoteDraft, NoteErrors, SaveNoteResult } from "../types";

interface NoteFormProps {
  heading: string;
  initial: NoteDraft;
  /** Where "Cancel" goes. */
  cancelTo: string;
  save: (draft: NoteDraft) => Promise<SaveNoteResult>;
}

const FIELDS: readonly FormField<NoteDraft>[] = [
  { name: "title", label: noteLabels.title, kind: "text" },
  { name: "body", label: noteLabels.body, kind: "longText" },
];

/** The note form, shared by the new and edit screens. Opens the saved note when saving succeeds. */
export function NoteForm({ heading, initial, cancelTo, save }: NoteFormProps) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<NoteErrors>({});
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    const result = await save(draft);
    setSaving(false);
    if (result.ok) navigate(notesPaths.detail(result.note.id));
    else setErrors(result.errors);
  }

  return (
    <>
      <PageHeader title={heading} />
      <form className="form" noValidate onSubmit={submit}>
        <FormFields fields={FIELDS} draft={draft} errors={errors} onChange={setDraft} />
        <div className="actions">
          <Button type="submit" kind="primary" disabled={saving}>
            Save
          </Button>
          <ButtonLink to={cancelTo}>Cancel</ButtonLink>
        </div>
      </form>
    </>
  );
}
