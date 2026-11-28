import { createContext, useContext } from "react";
import type { User } from "../types";

export interface SignedIn {
  user: User;
  signOut: () => void;
}

export const SignedInContext = createContext<SignedIn | null>(null);

/** The signed-in user and a way to sign out. Works on every screen of the app. */
export function useSignedIn(): SignedIn {
  const signedIn = useContext(SignedInContext);
  if (!signedIn) throw new Error("useSignedIn needs the AuthGate around the app.");
  return signedIn;
}
