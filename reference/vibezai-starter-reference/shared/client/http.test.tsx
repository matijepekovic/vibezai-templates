// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubApi } from "../testing/stub-api";
import { callApi } from "./http";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("callApi", () => {
  it("fails with the server's own message when a route breaks", async () => {
    stubApi({ "POST /api/chat": { status: 503, body: { error: "AI is not switched on for this app." } } });

    await expect(callApi("POST", "/api/chat", {})).rejects.toThrow("AI is not switched on for this app.");
  });

  it("names the call when the server sends no message", async () => {
    stubApi({ "GET /api/notes": { status: 500 } });

    await expect(callApi("GET", "/api/notes")).rejects.toThrow("GET /api/notes failed with status 500.");
  });
});
