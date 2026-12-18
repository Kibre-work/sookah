"use client";

import { useActionState } from "react";
import { logIn } from "../actions";

export default function LogInForm({ lang, t }) {
  const [state, formAction, pending] = useActionState(logIn, { error: null });

  return (
    <form action={formAction} className="auth-form">
      <input type="hidden" name="lang" value={lang} />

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
          maxLength={100}
          autoComplete="current-password"
        />
      </label>

      {state?.error && (
        <p className="form-error" role="alert">
          {t[state.error]}
        </p>
      )}

      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? t.working : t.loginSubmit}
      </button>
    </form>
  );
}