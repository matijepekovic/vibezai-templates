import type { Database } from "../../shared/db";

const SECRET_BYTES = 32;

/**
 * The key that signs this app's sign-in cookies. Each app makes its own on
 * first use and keeps it in its own SQLite, so no key is ever written in code.
 */
export function readSigningSecret(db: Database): string {
  db.exec("CREATE TABLE IF NOT EXISTS auth_secret (id INTEGER PRIMARY KEY CHECK (id = 1), value TEXT NOT NULL)");
  db.exec("INSERT OR IGNORE INTO auth_secret (id, value) VALUES (1, ?)", createSecret());
  const [row] = db.exec<{ value: string }>("SELECT value FROM auth_secret WHERE id = 1").toArray();
  if (!row) throw new Error("The sign-in secret could not be stored.");
  return row.value;
}

function createSecret(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(SECRET_BYTES));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
