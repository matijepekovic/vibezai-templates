import { FieldError } from "./FieldError";

interface TextAreaProps {
  name: string;
  label: string;
  value: string;
  rows?: number;
  error?: string;
  onChange: (value: string) => void;
}

export function TextArea({ name, label, value, rows = 8, error, onChange }: TextAreaProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea
        name={name}
        rows={rows}
        value={value}
        aria-invalid={Boolean(error)}
        onChange={(event) => onChange(event.target.value)}
      />
      <FieldError error={error} />
    </label>
  );
}
