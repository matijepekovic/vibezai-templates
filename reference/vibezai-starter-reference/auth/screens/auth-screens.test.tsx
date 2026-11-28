// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubApi, type StubbedReply } from "../../shared/testing/stub-api";
import { AuthGate, useSignedIn } from "../client";
import type { Session } from "../types";

const USER = { id: "u1", name: "Dana Owner", email: "dana@example.com" };

function Greeting() {
  const { user, signOut } = useSignedIn();
  return <button onClick={signOut}>Sign out {user.name}</button>;
}

function openApp(session: Session, replies: Record<string, StubbedReply> = {}) {
  const calls = stubApi({ "GET /api/session": { status: 200, body: session }, ...replies });
  render(
    <AuthGate>
      <Greeting />
    </AuthGate>,
  );
  return calls;
}

function fill(label: RegExp, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("sign-in screens", () => {
  it("shows the app to a signed-in user", async () => {
    openApp({ user: USER, canSignUp: false });

    expect(await screen.findByRole("button", { name: "Sign out Dana Owner" })).toBeTruthy();
  });

  it("opens a new app on the sign-up screen", async () => {
    const calls = openApp({ user: null, canSignUp: true }, { "POST /api/auth/sign-up/email": { status: 200, body: {} } });

    await screen.findByRole("heading", { name: "Create your account" });
    fill(/^Name/, "Dana Owner");
    fill(/^Email/, "dana@example.com");
    fill(/^Password/, "long-enough-password");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await vi.waitFor(() => expect(calls.filter((call) => call === "GET /api/session")).toHaveLength(2));
    expect(calls).toContain("POST /api/auth/sign-up/email");
  });

  it("offers only sign-in once the app has its owner, and shows the server's message", async () => {
    openApp({ user: null, canSignUp: false }, { "POST /api/auth/sign-in/email": { status: 401, body: { message: "Invalid email or password" } } });

    await screen.findByRole("heading", { name: "Sign in" });
    expect(screen.queryByRole("button", { name: "Create an account" })).toBeNull();
    fill(/^Email/, "dana@example.com");
    fill(/^Password/, "wrong-password");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Invalid email or password")).toBeTruthy();
  });

  it("signs out and returns to the sign-in screen", async () => {
    const calls = openApp({ user: USER, canSignUp: false }, { "POST /api/auth/sign-out": { status: 200, body: {} } });

    fireEvent.click(await screen.findByRole("button", { name: "Sign out Dana Owner" }));

    await vi.waitFor(() => expect(calls).toContain("POST /api/auth/sign-out"));
  });
});
