import { betterAuth, type BetterAuthOptions } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import type { Database } from "../../shared/db";
import { ANYONE_CAN_SIGN_UP } from "../settings";
import type { User } from "../types";
import { readSigningSecret } from "./secret";
import { createSqliteDialect } from "./sqlite-dialect";

/** Accounts and sign-in for one app, stored in the app's own SQLite. */
export interface Accounts {
  /** Answers the sign-in library's own routes under /api/auth. */
  handle(request: Request): Promise<Response>;
  /** The signed-in user who sent this request, or null. */
  currentUser(request: Request): Promise<User | null>;
  canSignUp(): Promise<boolean>;
}

type SignIn = ReturnType<typeof startSignIn>;

export function createAccounts(db: Database): Accounts {
  const options: BetterAuthOptions = {
    secret: readSigningSecret(db),
    database: { dialect: createSqliteDialect(db), type: "sqlite", transaction: false },
    emailAndPassword: { enabled: true },
    telemetry: { enabled: false },
  };
  const tablesReady = lazy(async () => (await getMigrations(options)).runMigrations());
  const signInByOrigin = new Map<string, SignIn>();

  /** The library checks every request against the address it is served from, so each address gets its own instance. */
  async function signInFor(request: Request): Promise<SignIn> {
    await tablesReady();
    const origin = new URL(request.url).origin;
    const signIn = signInByOrigin.get(origin) ?? startSignIn(options, origin);
    signInByOrigin.set(origin, signIn);
    return signIn;
  }

  return {
    handle: async (request) => (await signInFor(request)).handler(request),
    async currentUser(request) {
      const signIn = await signInFor(request);
      const session = await signIn.api.getSession({ headers: request.headers });
      return session ? { id: session.user.id, name: session.user.name, email: session.user.email } : null;
    },
    async canSignUp() {
      await tablesReady();
      return ANYONE_CAN_SIGN_UP || !hasAccounts(db);
    },
  };
}

function startSignIn(options: BetterAuthOptions, origin: string) {
  const served: BetterAuthOptions = { ...options, baseURL: origin };
  return betterAuth(served);
}

function hasAccounts(db: Database): boolean {
  return db.exec('SELECT 1 AS found FROM "user" LIMIT 1').toArray().length > 0;
}

/** Runs `work` on the first call and hands every caller the same result. */
function lazy<T>(work: () => Promise<T>): () => Promise<T> {
  let result: Promise<T> | undefined;
  return () => (result ??= work());
}
