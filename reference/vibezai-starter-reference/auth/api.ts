import { callApi } from "../shared/client/http";
import type { Session } from "./types";

export interface Credentials {
  email: string;
  password: string;
}

export interface NewAccount extends Credentials {
  name: string;
}

export type AuthResult = { ok: true } | { ok: false; message: string };

const OK = 200;

/** Browser-side calls to the sign-in routes. */
export const authApi = {
  async session(): Promise<Session> {
    return (await callApi("GET", "/api/session")).data as Session;
  },

  signIn(credentials: Credentials): Promise<AuthResult> {
    return send("/api/auth/sign-in/email", credentials);
  },

  signUp(account: NewAccount): Promise<AuthResult> {
    return send("/api/auth/sign-up/email", account);
  },

  async signOut(): Promise<void> {
    await callApi("POST", "/api/auth/sign-out", {});
  },
};

async function send(path: string, body: Credentials): Promise<AuthResult> {
  const response = await callApi("POST", path, body);
  if (response.status === OK) return { ok: true };
  const message = (response.data as { message?: string } | undefined)?.message;
  return { ok: false, message: message ?? "That did not work. Try again." };
}
