"use client";

import { useActionState } from "react";
import { login } from "@/app/admin/actions";
import { Field } from "@/components/field";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="mt-8 space-y-6">
      <Field id="email" label="Email">
        {(props) => <input {...props} name="email" type="email" autoComplete="username" required className="field" />}
      </Field>
      <Field id="password" label="Password">
        {(props) => <input {...props} name="password" type="password" autoComplete="current-password" required className="field" />}
      </Field>
      <p role="alert" className="font-medium text-red empty:hidden">{state.message}</p>
      <button type="submit" disabled={pending} className="btn btn-primary w-full">{pending ? "Logging in" : "Log in"}</button>
    </form>
  );
}
