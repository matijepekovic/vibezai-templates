import type { Context } from "hono";

/** The fields of a form, by how the form sends them: text or yes-or-no. */
export interface DraftFieldNames<Text extends string, Flag extends string> {
  text: readonly Text[];
  flags: readonly Flag[];
}

/**
 * Reads the named fields of a JSON body as a form draft. A missing or mistyped
 * text field comes back empty and a missing yes-or-no field comes back false,
 * so the feature's schema can answer with a message for each field.
 */
export async function readDraft<Text extends string, Flag extends string>(
  c: Context,
  fields: DraftFieldNames<Text, Flag>,
): Promise<Record<Text, string> & Record<Flag, boolean>> {
  const body = await readJsonObject(c);
  const text = fields.text.map((field) => [field, toText(body[field])]);
  const flags = fields.flags.map((field) => [field, body[field] === true]);
  return Object.fromEntries([...text, ...flags]) as Record<Text, string> & Record<Flag, boolean>;
}

/** Turns a route parameter into a row id, or undefined when it is not one. */
export function parseId(param: string | undefined): number | undefined {
  const id = Number(param);
  return Number.isInteger(id) && id > 0 ? id : undefined;
}

async function readJsonObject(c: Context): Promise<Record<string, unknown>> {
  try {
    const body: unknown = await c.req.json();
    return typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function toText(value: unknown): string {
  if (typeof value === "string") return value;
  return typeof value === "number" ? String(value) : "";
}
