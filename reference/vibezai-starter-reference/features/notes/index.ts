import type { Database } from "../../shared/db";
import type { ServerFeature } from "../../shared/feature";
import { createNotesStore, migrateNotes } from "./data";
import { createNotesService, type NotesService } from "./logic";
import { notesRoutes } from "./routes";

/** A saved note and the shapes used to save one. Types only; any code may use them. */
export type { Note, NoteDraft, NoteErrors, SaveNoteResult } from "./types";

/** What notesService returns: list, get, create, update and remove notes. */
export type { NotesService };

/** Reads and changes notes in the app's database. Any server code may call it. */
export function notesService(db: Database): NotesService {
  return createNotesService(createNotesStore(db));
}

/** Creates the notes table and serves the notes routes at /api/notes. Only the app server uses it. */
export const notesFeature: ServerFeature = {
  name: "notes",
  migrate: migrateNotes,
  routes: notesRoutes,
};
