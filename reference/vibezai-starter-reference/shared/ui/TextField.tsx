import { FieldError } from "./FieldError";

interface TextFieldProps {
  name: string;
  label: string;
  value: string;
  type?: "text" | "email" | "number" | "date" | "password";
  error?: string;
  onChange: (value: string) => void;
}

export function TextField({ name, label, value, type = "text", error, onChange }: TextFieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        name={name}
        value={value}
        aria-invalid={Boolean(error)}
        onChange={(event) => onChange(event.target.value)}
      />
      <FieldError error={error} />
    </label>
  );
}
