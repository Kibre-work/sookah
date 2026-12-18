"use client";

import { useActionState } from "react";
import { signUp } from "../actions";

export default function SignUpForm({ lang, t }) {
  const [state, formAction, pending] = useActionState(signUp, { error: null });

  return (
    <form action={formAction} className="auth-form">
      <input type="hidden" name="lang" value={lang} />

      <label>
        <span>{t.name}</span>
        <input
          type="text"
          name="name"
          dir="auto"
          required
          minLength={2}
          maxLength={80}
          autoComplete="name"
        />
      </label>

      <label>
        <span>{t.email}</span>
        <input
          type="email"
          name="email"
          dir="ltr"
          required
          maxLength={254}
          autoComplete="email"
        />
      </label>

      <label>
        <span>{t.password}</span>
        <input
          type="password"
          name="password"
          dir="ltr"
          required
          minLength={8}
          maxLength={100}
          autoComplete="new-password"
        />
        <small>{t.passwordHint}</small>
      </label>

      {state?.error && (
        <p className="form-error" role="alert">
          {t[state.error]}
        </p>
      )}

      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? t.working : t.submit}
      </button>
    </form>
  );
}