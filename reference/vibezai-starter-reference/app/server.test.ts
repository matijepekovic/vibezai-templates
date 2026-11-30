import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import type { ServerFeature } from "../shared/feature";
import type { Platform } from "../shared/platform";
import { createMemoryDatabase } from "../shared/testing/memory-db";
import { serverFeatures } from "./features.server";
import { createServer } from "./server";

describe("app server", () => {
  it("mounts every feature under /api/<name>, open to every visitor", async () => {
    const server = createServer(createMemoryDatabase(), serverFeatures);

    for (const feature of serverFeatures) {
      expect((await server.request(`/api/${feature.name}`)).status).toBe(200);
    }
  });

  it("answers unknown routes with a JSON 404", async () => {
    const server = createServer(createMemoryDatabase(), serverFeatures);

    const response = await server.request("/api/missing");

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "Not found" });
  });

  it("hands what the platform provides to every feature's routes", async () => {
    const platform: Platform = {};
    const received: Platform[] = [];
    const probe: ServerFeature = {
      name: "probe",
      migrate: () => undefined,
      routes: (_db, given) => {
        received.push(given);
        return new Hono();
      },
    };

    createServer(createMemoryDatabase(), [probe], platform);

    expect(received).toEqual([platform]);
    expect(received[0]).toBe(platform);
  });
});
