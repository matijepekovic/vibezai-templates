import { CheckboxField } from "./CheckboxField";
import { TextArea } from "./TextArea";
import { TextField } from "./TextField";

export type FormFieldKind = "text" | "longText" | "number" | "date" | "email" | "yesNo";

/** One field of a form: which draft value it edits, its label and the input it uses. */
export interface FormField<Draft> {
  name: keyof Draft & string;
  label: string;
  kind: FormFieldKind;
}

type DraftValue = string | boolean;

interface FormFieldsProps<Draft> {
  fields: readonly FormField<Draft>[];
  draft: Draft;
  errors: Partial<Record<keyof Draft, string>>;
  onChange: (draft: Draft) => void;
}

interface FieldInputProps {
  name: string;
  label: string;
  kind: FormFieldKind;
  value: DraftValue;
  error?: string;
  onChange: (value: DraftValue) => void;
}

const INPUT_TYPES = { text: "text", longText: "text", number: "number", date: "date", email: "email", yesNo: "text" } as const;

/** Shows one input per field of a draft and reports every edit as a new draft. */
export function FormFields<Draft extends Record<keyof Draft, DraftValue>>({
  fields,
  draft,
  errors,
  onChange,
}: FormFieldsProps<Draft>) {
  return (
    <>
      {fields.map(({ name, label, kind }) => (
        <FieldInput
          key={name}
          name={name}
          label={label}
          kind={kind}
          value={draft[name]}
          error={errors[name]}
          onChange={(value) => onChange({ ...draft, [name]: value })}
        />
      ))}
    </>
  );
}

function FieldInput({ name, label, kind, value, error, onChange }: FieldInputProps) {
  if (typeof value === "boolean") {
    return <CheckboxField name={name} label={label} checked={value} error={error} onChange={onChange} />;
  }
  if (kind === "longText") {
    return <TextArea name={name} label={label} value={value} error={error} onChange={onChange} />;
  }
  return <TextField name={name} label={label} type={INPUT_TYPES[kind]} value={value} error={error} onChange={onChange} />;
}
