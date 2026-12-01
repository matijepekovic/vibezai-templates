import { notesScreens } from "../../features/notes/client";
import { ButtonLink } from "../../shared/ui/ButtonLink";
import { PageHeader } from "../../shared/ui/PageHeader";

/** The page at /. Replace its text and its buttons with the app's own; each button that opens a screen is listed in app/flow.json. */
export function HomeScreen() {
  return (
    <>
      <PageHeader title="Home" />
      <p>This app starts with notes. Open them, or ask for the features you need.</p>
      <ButtonLink to={notesScreens.path} kind="primary">
        Open notes
      </ButtonLink>
    </>
  );
}
