import { describe, expect, it } from "vitest";
import {
  optionalDate,
  optionalEmail,
  optionalLongText,
  optionalNumber,
  optionalText,
  requiredDate,
  requiredEmail,
  requiredLongText,
  requiredNumber,
  requiredText,
  yesNo,
} from "./fields";

/** The first message a check gives for a value, or undefined when it passes. */
function messageFor(check: { safeParse(value: unknown): { success: boolean; error?: { issues: { message: string }[] } } }, value: unknown) {
  return check.safeParse(value).error?.issues[0]?.message;
}

describe("text checks", () => {
  it("trims text", () => {
    expect(requiredText("Name").parse("  Ada ")).toBe("Ada");
  });

  it("rejects required text that is empty", () => {
    expect(messageFor(requiredText("Name"), "   ")).toBe("Name is required.");
    expect(messageFor(requiredLongText("Scope"), "")).toBe("Scope is required.");
  });

  it("accepts optional text that is empty", () => {
    expect(optionalText("Phone").parse("")).toBe("");
    expect(optionalLongText("Scope").parse(" ")).toBe("");
  });

  it("rejects text that is too long", () => {
    expect(messageFor(optionalText("Full name"), "x".repeat(201))).toBe("Keep full name under 200 characters.");
    expect(messageFor(optionalLongText("Scope"), "x".repeat(10_001))).toBe("Keep scope under 10000 characters.");
  });
});

describe("email checks", () => {
  it("accepts an email address", () => {
    expect(requiredEmail("Email").parse(" ada@example.com ")).toBe("ada@example.com");
  });

  it("rejects text that is not an email address", () => {
    expect(messageFor(requiredEmail("Email"), "ada")).toBe("Email must be an email address.");
    expect(messageFor(optionalEmail("Email"), "ada@")).toBe("Email must be an email address.");
  });

  it("accepts an optional email that is empty and rejects a required one", () => {
    expect(optionalEmail("Email").parse("")).toBe("");
    expect(messageFor(requiredEmail("Email"), "")).toBe("Email is required.");
  });
});

describe("date checks", () => {
  it("accepts a calendar date", () => {
    expect(requiredDate("Due on").parse("2026-03-14")).toBe("2026-03-14");
  });

  it("rejects text that is not a real date", () => {
    expect(messageFor(requiredDate("Due on"), "14/03/2026")).toBe("Due on must be a date.");
    expect(messageFor(optionalDate("Due on"), "2026-02-31")).toBe("Due on must be a date.");
  });

  it("accepts an optional date that is empty and rejects a required one", () => {
    expect(optionalDate("Due on").parse("")).toBe("");
    expect(messageFor(requiredDate("Due on"), "")).toBe("Due on is required.");
  });
});

describe("number checks", () => {
  it("turns typed text into a number", () => {
    expect(requiredNumber("Amount").parse(" 12.5 ")).toBe(12.5);
    expect(optionalNumber("Amount").parse("-3")).toBe(-3);
  });

  it("rejects text that is not a number", () => {
    expect(messageFor(requiredNumber("Amount"), "twelve")).toBe("Amount must be a number.");
    expect(messageFor(optionalNumber("Amount"), "1e999")).toBe("Amount must be a number.");
  });

  it("turns an empty optional number into null and rejects an empty required one", () => {
    expect(optionalNumber("Amount").parse("")).toBeNull();
    expect(messageFor(requiredNumber("Amount"), "")).toBe("Amount is required.");
  });
});

describe("yes-or-no check", () => {
  it("accepts true and false only", () => {
    expect(yesNo().parse(true)).toBe(true);
    expect(yesNo().safeParse("yes").success).toBe(false);
  });
});
