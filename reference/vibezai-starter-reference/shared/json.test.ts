import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { parseId, readDraft } from "./json";

const FIELDS = { text: ["name", "amount"], flags: ["isActive"] } as const;

async function readBody(body: string): Promise<unknown> {
  const server = new Hono().post("/", async (c) => c.json(await readDraft(c, FIELDS)));
  return (await server.request("/", { method: "POST", body })).json();
}

describe("readDraft", () => {
  it("reads text and yes-or-no fields and drops the rest", async () => {
    const draft = await readBody(JSON.stringify({ name: "Ada", amount: "12", isActive: true, extra: "ignored" }));

    expect(draft).toEqual({ name: "Ada", amount: "12", isActive: true });
  });

  it("reads a number sent for a text field as text", async () => {
    expect(await readBody(JSON.stringify({ amount: 12.5 }))).toMatchObject({ amount: "12.5" });
  });

  it("fills missing and mistyped fields with empty values", async () => {
    expect(await readBody(JSON.stringify({ name: null, isActive: "yes" }))).toEqual({ name: "", amount: "", isActive: false });
  });

  it("treats a body that is not a JSON object as empty", async () => {
    expect(await readBody("not json")).toEqual({ name: "", amount: "", isActive: false });
  });
});

describe("parseId", () => {
  it("accepts positive whole numbers only", () => {
    expect(parseId("7")).toBe(7);
    expect(parseId("0")).toBeUndefined();
    expect(parseId("1.5")).toBeUndefined();
    expect(parseId("abc")).toBeUndefined();
    expect(parseId(undefined)).toBeUndefined();
  });
});
