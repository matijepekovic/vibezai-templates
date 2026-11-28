import { ButtonLink } from "../../../shared/ui/ButtonLink";
import { EmptyState } from "../../../shared/ui/EmptyState";
import { notesPaths } from "../paths";

export function NoteMissing() {
  const allNotes = <ButtonLink to={notesPaths.list}>All notes</ButtonLink>;

  return <EmptyState message="This note does not exist." action={allNotes} />;
}
