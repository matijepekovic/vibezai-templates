import { z } from "zod";
import type { Database, Row, SqlValue } from "../../shared/db";
import { optionalLongText, requiredText } from "../../shared/fields";
import { noteLabels } from "./labels";
import type { Note, NoteInput } from "./types";

export const noteInputSchema: z.ZodType<NoteInput, z.ZodTypeDef, unknown> = z.object({
  title: requiredText(noteLabels.title),
  body: optionalLongText(noteLabels.body),
});

interface NoteRow extends Row {
  id: number;
  title: string;
  body: string;
  created_at: number;
  updated_at: number;
}

export function migrateNotes(db: Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);
}

export function createNotesStore(db: Database) {
  return {
    list(): Note[] {
      const rows = db.exec<NoteRow>("SELECT * FROM notes ORDER BY updated_at DESC, id DESC");
      return rows.toArray().map(toNote);
    },
    find(id: number): Note | undefined {
      return firstNote(db.exec<NoteRow>("SELECT * FROM notes WHERE id = ?", id).toArray());
    },
    insert(input: NoteInput, now: number): Note {
      const rows = db.exec<NoteRow>(
        "INSERT INTO notes (title, body, created_at, updated_at) VALUES (?, ?, ?, ?) RETURNING *",
        ...toBindings(input),
        now,
        now,
      );
      return toNote(requireRow(rows.toArray()));
    },
    update(id: number, input: NoteInput, now: number): Note | undefined {
      const rows = db.exec<NoteRow>(
        "UPDATE notes SET title = ?, body = ?, updated_at = ? WHERE id = ? RETURNING *",
        ...toBindings(input),
        now,
        id,
      );
      return firstNote(rows.toArray());
    },
    remove(id: number): boolean {
      return db.exec<NoteRow>("DELETE FROM notes WHERE id = ? RETURNING *", id).toArray().length > 0;
    },
  };
}

function firstNote(rows: NoteRow[]): Note | undefined {
  const row = rows[0];
  return row ? toNote(row) : undefined;
}

function requireRow(rows: NoteRow[]): NoteRow {
  const row = rows[0];
  if (!row) throw new Error("The database returned no row for an inserted note.");
  return row;
}

/** The values of a note in column order, as the database stores them. */
function toBindings(input: NoteInput): SqlValue[] {
  return [
    input.title,
    input.body,
  ];
}

function toNote(row: NoteRow): Note {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
