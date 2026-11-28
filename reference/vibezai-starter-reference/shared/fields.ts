import { z } from "zod";

const TEXT_MAX = 200;
const LONG_TEXT_MAX = 10_000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DATE_LENGTH = 10;

/**
 * Checks for the values a form sends, one per kind of field. A feature's Zod
 * schema in data.ts is built from these, so every feature words its messages
 * the same way. `label` is the field's name as the person sees it.
 */

/** A line of text that must be filled in. */
export function requiredText(label: string) {
  return optionalText(label).min(1, requiredMessage(label));
}

/** A line of text that may be left empty. */
export function optionalText(label: string) {
  return boundedText(label, TEXT_MAX);
}

/** Several lines of text that must be filled in. */
export function requiredLongText(label: string) {
  return optionalLongText(label).min(1, requiredMessage(label));
}

/** Several lines of text that may be left empty. */
export function optionalLongText(label: string) {
  return boundedText(label, LONG_TEXT_MAX);
}

/** An email address that must be filled in. */
export function requiredEmail(label: string) {
  return requiredText(label).refine(isEmail, `${label} must be an email address.`);
}

/** An email address, or empty text. */
export function optionalEmail(label: string) {
  return optionalText(label).refine((text) => text === "" || isEmail(text), `${label} must be an email address.`);
}

/** A calendar date such as 2026-03-14 that must be filled in. */
export function requiredDate(label: string) {
  return requiredText(label).refine(isDate, `${label} must be a date.`);
}

/** A calendar date such as 2026-03-14, or empty text. */
export function optionalDate(label: string) {
  return optionalText(label).refine((text) => text === "" || isDate(text), `${label} must be a date.`);
}

/** A number that must be filled in. The form sends it as text. */
export function requiredNumber(label: string) {
  return requiredText(label).transform((text, context) => toNumber(text, label, context));
}

/** A number, or null when the field is left empty. The form sends it as text. */
export function optionalNumber(label: string) {
  return optionalText(label).transform((text, context) => (text === "" ? null : toNumber(text, label, context)));
}

/** A yes-or-no value. */
export function yesNo() {
  return z.boolean();
}

function boundedText(label: string, max: number) {
  return z.string().trim().max(max, `Keep ${label.toLowerCase()} under ${max} characters.`);
}

function requiredMessage(label: string): string {
  return `${label} is required.`;
}

function isEmail(text: string): boolean {
  return EMAIL_PATTERN.test(text);
}

function isDate(text: string): boolean {
  if (!DATE_PATTERN.test(text)) return false;
  const time = Date.parse(`${text}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, DATE_LENGTH) === text;
}

function toNumber(text: string, label: string, context: z.RefinementCtx): number {
  const value = Number(text);
  if (Number.isFinite(value)) return value;
  context.addIssue({ code: z.ZodIssueCode.custom, message: `${label} must be a number.` });
  return z.NEVER;
}
