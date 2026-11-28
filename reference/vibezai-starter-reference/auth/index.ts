import { createMiddleware } from "hono/factory";
import type { Database } from "../shared/db";
import { createAccounts } from "./server/accounts";
import type { Session, User } from "./types";

export type { Session, User } from "./types";

export interface AuthEnv {
  Variables: { user: User };
}

const SIGN_IN_ROUTES = "/api/auth/";
const SIGN_UP_ROUTES = "/api/auth/sign-up/";
const SESSION_ROUTE = "/api/session";

/**
 * Runs before every feature route. It serves sign-in, sign-up and sign-out,
 * tells the browser who is signed in, and turns away everyone else. Feature
 * routes read the signed-in user with `c.get("user")`.
 */
export function requireUser(db: Database) {
  const accounts = createAccounts(db);

  return createMiddleware<AuthEnv>(async (c, next) => {
    const path = c.req.path;
    if (path.startsWith(SIGN_UP_ROUTES) && !(await accounts.canSignUp())) {
      return refuse(c.req.raw, { message: "This app is not taking new accounts." }, 403);
    }
    if (path.startsWith(SIGN_IN_ROUTES)) return accounts.handle(c.req.raw);

    const user = await accounts.currentUser(c.req.raw);
    if (path === SESSION_ROUTE) {
      return c.json<Session>({ user, canSignUp: await accounts.canSignUp() });
    }
    if (!user) return refuse(c.req.raw, { error: "Sign in first" }, 401);
    c.set("user", user);
    await next();
  });
}

/** Reads what the browser sent before turning it away; the platform reports an error when an answer leaves a request unread. */
async function refuse(request: Request, body: object, status: number): Promise<Response> {
  await request.arrayBuffer();
  return Response.json(body, { status });
}
