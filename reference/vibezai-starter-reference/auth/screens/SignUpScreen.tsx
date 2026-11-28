import { useState, type ReactNode } from "react";
import { TextField } from "../../shared/ui/TextField";
import { authApi } from "../api";
import { AccountForm } from "./AccountForm";

interface SignUpScreenProps {
  /** A button that opens the sign-in screen. */
  other: ReactNode;
  onDone: () => void;
}

export function SignUpScreen({ other, onDone }: SignUpScreenProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <AccountForm
      heading="Create your account"
      submitLabel="Create account"
      other={other}
      submit={() => authApi.signUp({ name, email, password })}
      onDone={onDone}
    >
      <TextField name="name" label="Name" value={name} onChange={setName} />
      <TextField name="email" label="Email" type="email" value={email} onChange={setEmail} />
      <TextField name="password" label="Password (8 characters or more)" type="password" value={password} onChange={setPassword} />
    </AccountForm>
  );
}
