import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "../../shared/ui/Button";
import { FieldError } from "../../shared/ui/FieldError";
import { PageHeader } from "../../shared/ui/PageHeader";
import type { AuthResult } from "../api";

interface AccountFormProps {
  heading: string;
  submitLabel: string;
  /** The inputs of the form. */
  children: ReactNode;
  /** A link to the other form, shown next to the submit button. */
  other?: ReactNode;
  submit: () => Promise<AuthResult>;
  onDone: () => void;
}

/** The frame shared by the sign-in and sign-up screens: heading, inputs, the server's message and the button. */
export function AccountForm({ heading, submitLabel, children, other, submit, onDone }: AccountFormProps) {
  const [message, setMessage] = useState<string>();
  const [sending, setSending] = useState(false);

  async function send(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    const result = await submit();
    setSending(false);
    if (result.ok) onDone();
    else setMessage(result.message);
  }

  return (
    <main>
      <PageHeader title={heading} />
      <form className="form" onSubmit={send}>
        {children}
        <FieldError error={message} />
        <div className="actions">
          <Button type="submit" kind="primary" disabled={sending}>
            {submitLabel}
          </Button>
          {other}
        </div>
      </form>
    </main>
  );
}
