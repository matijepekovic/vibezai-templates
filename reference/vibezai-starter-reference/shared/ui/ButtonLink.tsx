import type { ReactNode } from "react";
import { Link } from "react-router";
import type { ButtonKind } from "./Button";

interface ButtonLinkProps {
  to: string;
  kind?: ButtonKind;
  children: ReactNode;
}

/** A link that looks like a button. */
export function ButtonLink({ to, kind = "secondary", children }: ButtonLinkProps) {
  return (
    <Link className={`button ${kind}`} to={to}>
      {children}
    </Link>
  );
}
