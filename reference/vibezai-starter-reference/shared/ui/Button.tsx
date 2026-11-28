import type { ReactNode } from "react";

export type ButtonKind = "primary" | "secondary" | "danger";

interface ButtonProps {
  kind?: ButtonKind;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
}

export function Button({ kind = "secondary", type = "button", disabled, onClick, children }: ButtonProps) {
  return (
    <button className={`button ${kind}`} type={type} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}
