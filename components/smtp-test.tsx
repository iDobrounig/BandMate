"use client";

import { useActionState } from "react";
import { sendTestEmail } from "@/lib/actions/users";
import type { FormState } from "@/lib/actions/auth";
import { SubmitButton, FormMsg } from "@/components/form";
import { useT } from "@/lib/i18n/client";
import { rich } from "@/lib/i18n/rich";

const initial: FormState = {};

export function SmtpTestForm({ adminEmail }: { adminEmail: string }) {
  const t = useT();
  const [state, action] = useActionState(sendTestEmail, initial);

  return (
    <form action={action} className="space-y-3">
      <p className="text-sm text-mute">
        {rich(t("settings.smtp.text"), { code: (s) => <code>{s}</code> })}
      </p>
      <div className="flex flex-wrap gap-2">
        <input
          className="input max-w-xs flex-1"
          name="to"
          type="email"
          defaultValue={adminEmail}
          required
        />
        <SubmitButton className="btn" pendingText={t("settings.smtp.pending")}>
          {t("settings.smtp.submit")}
        </SubmitButton>
      </div>
      <FormMsg state={state} />
    </form>
  );
}
