import { Hono } from "hono";
import type { Database } from "../../shared/db";
import { parseId, readDraft } from "../../shared/json";
import { createNotesStore } from "./data";
import { createNotesService } from "./logic";

const DRAFT_FIELDS = { text: ["title", "body"], flags: [] } as const;
const CREATED = 201;
const NO_CONTENT = 204;
const NOT_FOUND = 404;
const INVALID = 422;

/** JSON routes for notes, mounted at /api/notes. */
export function notesRoutes(db: Database): Hono {
  const notes = createNotesService(createNotesStore(db));
  const routes = new Hono();
  const notFound = { error: "Note not found" };

  routes.get("/", (c) => c.json(notes.list()));

  routes.post("/", async (c) => {
    const result = notes.create(await readDraft(c, DRAFT_FIELDS));
    return result.ok ? c.json(result.note, CREATED) : c.json({ errors: result.errors }, INVALID);
  });

  routes.get("/:id", (c) => {
    const id = parseId(c.req.param("id"));
    const note = id ? notes.get(id) : undefined;
    return note ? c.json(note) : c.json(notFound, NOT_FOUND);
  });

  routes.put("/:id", async (c) => {
    const id = parseId(c.req.param("id"));
    const result = id ? notes.update(id, await readDraft(c, DRAFT_FIELDS)) : undefined;
    if (!result) return c.json(notFound, NOT_FOUND);
    return result.ok ? c.json(result.note) : c.json({ errors: result.errors }, INVALID);
  });

  routes.delete("/:id", (c) => {
    const id = parseId(c.req.param("id"));
    return id && notes.remove(id) ? c.body(null, NO_CONTENT) : c.json(notFound, NOT_FOUND);
  });

  return routes;
}
