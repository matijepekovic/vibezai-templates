import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { createMemoryDatabase } from "../shared/testing/memory-db";
import { signUp, TEST_ACCOUNT, TEST_ORIGIN } from "../shared/testing/sign-up";
import { requireUser, type AuthEnv } from "./index";

function createApp(db = createMemoryDatabase()) {
  const app = new Hono<AuthEnv>();
  app.use(requireUser(db));
  app.get("/api/whoami", (c) => c.json(c.get("user")));
  return app;
}

function post(path: string, body: unknown, cookie = "") {
  return new Request(TEST_ORIGIN + path, {
    method: "POST",
    headers: { "content-type": "application/json", origin: TEST_ORIGIN, cookie },
    body: JSON.stringify(body),
  });
}

describe("sign-in", () => {
  it("turns away a request with no session", async () => {
    const response = await createApp().request("/api/whoami");

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "Sign in first" });
  });

  it("lets the first person create an account and use the app", async () => {
    const app = createApp();
    expect(await (await app.request("/api/session")).json()).toEqual({ user: null, canSignUp: true });

    const cookie = await signUp(app);
    const user = await (await app.request("/api/whoami", { headers: { cookie } })).json();

    expect(user).toMatchObject({ name: TEST_ACCOUNT.name, email: TEST_ACCOUNT.email });
    expect(await (await app.request("/api/session", { headers: { cookie } })).json()).toEqual({ user, canSignUp: false });
  });

  it("closes sign-up once the app has an owner", async () => {
    const app = createApp();
    await signUp(app);

    const response = await app.request(post("/api/auth/sign-up/email", { ...TEST_ACCOUNT, email: "second@example.com" }));

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ message: "This app is not taking new accounts." });
  });

  it("signs in with the right password only", async () => {
    const app = createApp();
    await signUp(app);
    const { email, password } = TEST_ACCOUNT;

    expect((await app.request(post("/api/auth/sign-in/email", { email, password: "wrong-password" }))).status).toBe(401);
    expect((await app.request(post("/api/auth/sign-in/email", { email, password }))).status).toBe(200);
  });

  it("ends the session on sign-out", async () => {
    const app = createApp();
    const cookie = await signUp(app);

    expect((await app.request(post("/api/auth/sign-out", {}, cookie))).status).toBe(200);
    expect((await app.request("/api/whoami", { headers: { cookie } })).status).toBe(401);
  });

  it("keeps accounts when the app restarts", async () => {
    const db = createMemoryDatabase();
    const cookie = await signUp(createApp(db));

    expect((await createApp(db).request("/api/whoami", { headers: { cookie } })).status).toBe(200);
  });
});
