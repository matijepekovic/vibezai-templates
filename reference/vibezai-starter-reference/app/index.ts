import { DurableObject } from "cloudflare:workers";
import type { Hono } from "hono";
import type { AuthEnv } from "../auth";
import { serverFeatures } from "./features.server";
import { createServer } from "./server";

/** The bindings the platform gives the app. Workers AI is present only when the platform switches it on. */
interface AppEnv {
  AI?: Ai;
}

/** The app's single backend object. The platform sends every request that is not a static file here. */
export class App extends DurableObject<AppEnv> {
  private readonly server: Hono<AuthEnv>;

  constructor(ctx: DurableObjectState, env: AppEnv) {
    super(ctx, env);
    this.server = createServer(ctx.storage.sql, serverFeatures, { ai: env.AI });
  }

  async fetch(request: Request): Promise<Response> {
    return this.server.fetch(request);
  }
}
