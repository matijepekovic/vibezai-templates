import { useState, type ReactNode } from "react";
import { useLoad } from "../../shared/client/use-load";
import { Button } from "../../shared/ui/Button";
import { Loaded } from "../../shared/ui/Loaded";
import { authApi } from "../api";
import type { Session } from "../types";
import { SignedInContext } from "./current-user";
import { SignInScreen } from "./SignInScreen";
import { SignUpScreen } from "./SignUpScreen";

interface AuthGateProps {
  /** The app, shown only to a signed-in user. */
  children: ReactNode;
}

/** Shows the app to a signed-in user and the sign-in or sign-up screen to everyone else. */
export function AuthGate({ children }: AuthGateProps) {
  const [attempt, setAttempt] = useState(0);
  const session = useLoad(authApi.session, attempt);
  const reload = () => setAttempt((count) => count + 1);

  return (
    <Loaded state={session}>
      {({ user, canSignUp }) =>
        user ? (
          <SignedInContext.Provider value={{ user, signOut: () => void authApi.signOut().then(reload) }}>
            {children}
          </SignedInContext.Provider>
        ) : (
          <SignedOut canSignUp={canSignUp} onDone={reload} />
        )
      }
    </Loaded>
  );
}

interface SignedOutProps extends Pick<Session, "canSignUp"> {
  onDone: () => void;
}

/** A new app opens on sign-up so its owner can make the first account; after that it opens on sign-in. */
function SignedOut({ canSignUp, onDone }: SignedOutProps) {
  const [creating, setCreating] = useState(canSignUp);

  if (creating) {
    return <SignUpScreen onDone={onDone} other={<Button onClick={() => setCreating(false)}>I have an account</Button>} />;
  }
  const other = canSignUp ? <Button onClick={() => setCreating(true)}>Create an account</Button> : undefined;
  return <SignInScreen onDone={onDone} other={other} />;
}
