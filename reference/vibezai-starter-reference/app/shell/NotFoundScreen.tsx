import { ButtonLink } from "../../shared/ui/ButtonLink";
import { PageHeader } from "../../shared/ui/PageHeader";

export function NotFoundScreen() {
  return (
    <>
      <PageHeader title="Page not found" />
      <p>That page does not exist.</p>
      <ButtonLink to="/">Back to home</ButtonLink>
    </>
  );
}
