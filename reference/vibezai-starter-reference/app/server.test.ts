import { describe, expect, it } from "vitest";
import { createMemoryDatabase } from "../shared/testing/memory-db";
import { signUp } from "../shared/testing/sign-up";
import { serverFeatures } from "./features.server";
import { createServer } from "./server";

describe("app server", () => {
  it("mounts every feature under /api/<name> for a signed-in user", async () => {
    const server = createServer(createMemoryDatabase(), serverFeatures);
    const cookie = await signUp(server);

    for (const feature of serverFeatures) {
      expect((await server.request(`/api/${feature.name}`, { headers: { cookie } })).status).toBe(200);
    }
  });

  it("keeps every feature closed to a visitor who is not signed in", async () => {
    const server = createServer(createMemoryDatabase(), serverFeatures);

    for (const feature of serverFeatures) {
      expect((await server.request(`/api/${feature.name}`)).status).toBe(401);
    }
  });

  it("answers unknown routes with a JSON 404", async () => {
    const server = createServer(createMemoryDatabase(), serverFeatures);
    const cookie = await signUp(server);

    const response = await server.request("/api/missing", { headers: { cookie } });

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "Not found" });
  });
});
