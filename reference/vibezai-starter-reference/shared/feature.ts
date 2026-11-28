import type { Hono } from "hono";
import type { Database } from "./db";
import type { Platform } from "./platform";

/** The server half of a feature, exported from its public index.ts. */
export interface ServerFeature {
  /** Folder name under features/. Its routes are mounted at /api/<name>. */
  name: string;
  /** Creates the feature's tables. Runs on every start, so it must be repeatable. */
  migrate(db: Database): void;
  /** Builds the feature's JSON routes. `platform` holds what the platform provides, such as Workers AI. */
  routes(db: Database, platform: Platform): Hono;
}
