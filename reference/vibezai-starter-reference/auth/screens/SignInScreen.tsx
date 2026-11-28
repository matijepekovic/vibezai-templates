import { useState, type ReactNode } from "react";
import { TextField } from "../../shared/ui/TextField";
import { authApi } from "../api";
import { AccountForm } from "./AccountForm";

interface SignInScreenProps {
  /** A button that opens the sign-up screen, when new accounts are allowed. */
  other?: ReactNode;
  onDone: () => void;
}

export function SignInScreen({ other, onDone }: SignInScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <AccountForm
      heading="Sign in"
      submitLabel="Sign in"
      other={other}
      submit={() => authApi.signIn({ email, password })}
      onDone={onDone}
    >
      <TextField name="email" label="Email" type="email" value={email} onChange={setEmail} />
      <TextField name="password" label="Password" type="password" value={password} onChange={setPassword} />
    </AccountForm>
  );
}
