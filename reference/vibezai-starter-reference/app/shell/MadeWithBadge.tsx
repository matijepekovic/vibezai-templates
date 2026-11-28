import { MADE_WITH } from "../made-with";

/** The small link to the platform that made the app, shown on every screen, signed in or not. */
export function MadeWithBadge() {
  return (
    <a className="made-with" href={MADE_WITH.href} target="_blank" rel="noopener">
      {MADE_WITH.label}
    </a>
  );
}
