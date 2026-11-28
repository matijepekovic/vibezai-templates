import { Hono } from "hono";
import { requireUser, type AuthEnv } from "../auth";
import type { Database } from "../shared/db";
import type { ServerFeature } from "../shared/feature";
import type { Platform } from "../shared/platform";

/** Builds the app's server: the sign-in check and every feature's routes under /api/<name>. */
export function createServer(
  db: Database,
  features: readonly ServerFeature[],
  platform: Platform = {},
): Hono<AuthEnv> {
  const server = new Hono<AuthEnv>();

  server.use(requireUser(db));
  for (const feature of features) {
    feature.migrate(db);
    server.route(`/api/${feature.name}`, feature.routes(db, platform));
  }
  server.notFound((c) => c.json({ error: "Not found" }, 404));

  return server;
}
