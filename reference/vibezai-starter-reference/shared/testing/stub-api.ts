import { vi } from "vitest";

export interface StubbedReply {
  status: number;
  body?: unknown;
}

/**
 * Answers each `fetch` call of a screen test with the reply registered for its
 * "METHOD path", and returns the list of calls made. Undo it after each test
 * with `vi.unstubAllGlobals()`. Never import this from app code.
 */
export function stubApi(replies: Record<string, StubbedReply>): string[] {
  const calls: string[] = [];
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const key = `${init?.method ?? "GET"} ${url}`;
    calls.push(key);
    const reply = replies[key] ?? { status: 404, body: { error: "Not found" } };
    const text = reply.body === undefined ? null : JSON.stringify(reply.body);
    return new Response(text, { status: reply.status });
  });
  return calls;
}
