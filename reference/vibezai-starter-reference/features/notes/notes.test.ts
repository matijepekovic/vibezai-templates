import { beforeEach, describe, expect, it } from "vitest";
import type { Database } from "../../shared/db";
import { createMemoryDatabase } from "../../shared/testing/memory-db";
import { createNotesStore, migrateNotes } from "./data";
import { createNotesService, type NotesService } from "./logic";
import { notesRoutes } from "./routes";
import type { NoteDraft, NoteInput } from "./types";

const DRAFT: NoteDraft = {
  title: "Example title",
  body: "Example body",
};

/** What DRAFT becomes once it is checked. */
const INPUT: NoteInput = {
  title: "Example title",
  body: "Example body",
};

let db: Database;

beforeEach(() => {
  db = createMemoryDatabase();
  migrateNotes(db);
});

async function send(method: string, path: string, body?: unknown): Promise<Response> {
  return notesRoutes(db).request(path, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

describe("notes logic", () => {
  let clock: number;
  let notes: NotesService;

  beforeEach(() => {
    clock = 1_000;
    notes = createNotesService(createNotesStore(db), () => clock);
  });

  it("creates a note with checked values and timestamps", () => {
    const result = notes.create({ ...DRAFT, title: "  Example title " });

    expect(result).toEqual({
      ok: true,
      note: { ...INPUT, id: 1, createdAt: 1_000, updatedAt: 1_000 },
    });
  });

  it("rejects a note with an empty title and saves nothing", () => {
    const result = notes.create({ ...DRAFT, title: "   " });

    expect(result).toEqual({ ok: false, errors: { title: "Title is required." } });
    expect(notes.list()).toEqual([]);
  });

  it("lists the most recently updated note first", () => {
    notes.create({ ...DRAFT, title: "First" });
    clock = 2_000;
    notes.create({ ...DRAFT, title: "Second" });
    clock = 3_000;
    notes.update(1, { ...DRAFT, title: "First, edited" });

    expect(notes.list().map((note) => note.title)).toEqual(["First, edited", "Second"]);
  });

  it("updates a note and keeps its creation time", () => {
    notes.create(DRAFT);
    clock = 5_000;

    const result = notes.update(1, { ...DRAFT, title: "Changed" });

    expect(result).toEqual({
      ok: true,
      note: { ...INPUT, title: "Changed", id: 1, createdAt: 1_000, updatedAt: 5_000 },
    });
  });

  it("returns undefined when updating a note that does not exist", () => {
    expect(notes.update(99, DRAFT)).toBeUndefined();
  });

  it("removes a note once", () => {
    notes.create(DRAFT);

    expect(notes.remove(1)).toBe(true);
    expect(notes.remove(1)).toBe(false);
    expect(notes.get(1)).toBeUndefined();
  });
});

describe("notes routes", () => {
  it("lists no notes before any exist", async () => {
    const response = await send("GET", "/");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });

  it("creates a note and serves it back", async () => {
    const created = await send("POST", "/", DRAFT);

    expect(created.status).toBe(201);
    expect(await created.json()).toMatchObject({ ...INPUT, id: 1 });
    expect(await (await send("GET", "/1")).json()).toMatchObject(INPUT);
  });

  it("answers 422 with field errors for a note with an empty title", async () => {
    const response = await send("POST", "/", { ...DRAFT, title: "" });

    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({ errors: { title: "Title is required." } });
  });

  it("treats a body that is not JSON as an empty note", async () => {
    const response = await notesRoutes(db).request("/", { method: "POST", body: "not json" });

    expect(response.status).toBe(422);
  });

  it("updates a note", async () => {
    await send("POST", "/", DRAFT);

    const response = await send("PUT", "/1", { ...DRAFT, title: "Changed" });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ ...INPUT, title: "Changed", id: 1 });
  });

  it("deletes a note", async () => {
    await send("POST", "/", DRAFT);

    expect((await send("DELETE", "/1")).status).toBe(204);
    expect((await send("GET", "/1")).status).toBe(404);
  });

  it("answers 404 for ids that are not numbers or do not exist", async () => {
    expect((await send("GET", "/abc")).status).toBe(404);
    expect((await send("PUT", "/42", DRAFT)).status).toBe(404);
    expect((await send("DELETE", "/42")).status).toBe(404);
  });
});
