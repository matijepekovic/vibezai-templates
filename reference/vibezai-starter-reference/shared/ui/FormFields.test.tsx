// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FormFields, type FormField } from "./FormFields";

interface Draft {
  name: string;
  scope: string;
  amount: string;
  isActive: boolean;
}

const FIELDS: readonly FormField<Draft>[] = [
  { name: "name", label: "Name", kind: "text" },
  { name: "scope", label: "Scope", kind: "longText" },
  { name: "amount", label: "Amount", kind: "number" },
  { name: "isActive", label: "Is active", kind: "yesNo" },
];

const DRAFT: Draft = { name: "Ada", scope: "", amount: "12", isActive: false };

afterEach(cleanup);

describe("FormFields", () => {
  it("shows each field with the input for its kind", () => {
    render(<FormFields fields={FIELDS} draft={DRAFT} errors={{}} onChange={vi.fn()} />);

    expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe("Ada");
    expect(screen.getByLabelText("Scope").tagName).toBe("TEXTAREA");
    expect(screen.getByLabelText("Amount").getAttribute("type")).toBe("number");
    expect((screen.getByLabelText("Is active") as HTMLInputElement).checked).toBe(false);
  });

  it("reports typed text as a new draft", () => {
    const onChange = vi.fn();
    render(<FormFields fields={FIELDS} draft={DRAFT} errors={{}} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Grace" } });

    expect(onChange).toHaveBeenCalledWith({ ...DRAFT, name: "Grace" });
  });

  it("reports a ticked box as a new draft", () => {
    const onChange = vi.fn();
    render(<FormFields fields={FIELDS} draft={DRAFT} errors={{}} onChange={onChange} />);

    fireEvent.click(screen.getByLabelText("Is active"));

    expect(onChange).toHaveBeenCalledWith({ ...DRAFT, isActive: true });
  });

  it("shows a field's error under it", () => {
    render(<FormFields fields={FIELDS} draft={DRAFT} errors={{ amount: "Amount must be a number." }} onChange={vi.fn()} />);

    expect(screen.getByText("Amount must be a number.")).toBeTruthy();
    expect(screen.getByRole("spinbutton").getAttribute("aria-invalid")).toBe("true");
  });
});
