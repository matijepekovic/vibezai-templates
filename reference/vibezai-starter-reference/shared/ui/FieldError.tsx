interface FieldErrorProps {
  error?: string;
}

/** The message under a field that failed its check. Shows nothing when there is none. */
export function FieldError({ error }: FieldErrorProps) {
  return error ? <small className="field-error">{error}</small> : null;
}
