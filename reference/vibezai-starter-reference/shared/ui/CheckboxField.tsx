import { FieldError } from "./FieldError";

interface CheckboxFieldProps {
  name: string;
  label: string;
  checked: boolean;
  error?: string;
  onChange: (checked: boolean) => void;
}

export function CheckboxField({ name, label, checked, error, onChange }: CheckboxFieldProps) {
  return (
    <label className="field checkbox">
      <input type="checkbox" name={name} checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
      <FieldError error={error} />
    </label>
  );
}
