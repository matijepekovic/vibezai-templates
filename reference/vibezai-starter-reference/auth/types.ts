/** A person with an account in this app. */
export interface User {
  id: string;
  name: string;
  email: string;
}

/** What the browser learns when the app opens: who is signed in, and whether a new account can be made. */
export interface Session {
  user: User | null;
  canSignUp: boolean;
}
