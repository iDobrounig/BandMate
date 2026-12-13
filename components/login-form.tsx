"use client";

import { useActionState } from "react";
import { login, type FormState } from "@/lib/actions/auth";
import { SubmitButton, FormMsg } from "@/components/form";
import { useT } from "@/lib/i18n/client";

const initial: FormState = {};

export function LoginForm({ next }: { next?: string }) {
  const t = useT();
  const [state, action] = useActionState(login, initial);
  return (
    <form action={action} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      <div>
        <label className="label" htmlFor="email">
          {t("auth.email")}
        </label>
        <input
          className="input"
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          autoFocus
        />
      </div>
      <div>
        <label className="label" htmlFor="password">
          {t("auth.password")}
        </label>
        <input
          className="input"
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      <FormMsg state={state} />
      <SubmitButton className="btn btn-primary w-full" pendingText={t("auth.login.pending")}>
        {t("auth.login.submit")}
      </SubmitButton>
    </form>
  );
}
