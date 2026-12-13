"use client";

import { useActionState } from "react";
import { sendTestEmail } from "@/lib/actions/users";
import type { FormState } from "@/lib/actions/auth";
import { SubmitButton, FormMsg } from "@/components/form";
import { useT } from "@/lib/i18n/client";

const initial: FormState = {};

export function SmtpTestForm({ adminEmail }: { adminEmail: string }) {
  const t = useT();
  const [state, action] = useActionState(sendTestEmail, initial);
  // {env} steht im Text für die <code>-Auszeichnung.
  const [textBefore, textAfter] = t("settings.smtp.text").split("{env}");

  return (
    <form action={action} className="space-y-3">
      <p className="text-sm text-mute">
        {textBefore}
        <code>.env</code>
        {textAfter}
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
