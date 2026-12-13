"use client";

import { useActionState, useEffect, useState } from "react";
import {
  updateProfile,
  changePassword,
  type FormState,
} from "@/lib/actions/auth";
import { SubmitButton, FormMsg } from "@/components/form";
import { NotifyMatrix } from "@/components/notify-matrix";
import type { SettingsMap } from "@/lib/notifications";
import type { User, NotifyChannel } from "@/lib/db/schema";
import { currentSubscription } from "@/lib/push-client";
import { LocaleSelect } from "@/components/locale-select";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";
import { useT } from "@/lib/i18n/client";

const initial: FormState = {};

export function ProfileForm({
  user,
  instrument,
  settings,
  channel,
  deviceCount,
  defaultLocale,
  instrumentSuggestions,
}: {
  instrumentSuggestions: string[];
  /** Nur die Felder, die das Formular braucht — nie den ganzen User (passwordHash, resetToken) an den Client geben. */
  user: Pick<User, "name" | "email" | "digestEnabled" | "locale">;
  /** Instrument in der aktiven Band (aus band_members). */
  instrument: string | null;
  settings: SettingsMap;
  /** Kanalwahl; undefined, wenn Push am Server aus ist. */
  channel?: NotifyChannel;
  deviceCount?: number;
  /** Instanz-Standardsprache (für die Option „Standard“). */
  defaultLocale: Locale;
}) {
  const t = useT();
  const [state, action] = useActionState(updateProfile, initial);
  return (
    <form action={action} className="space-y-6">
      <section className="card p-5">
        <h2 className="headline mb-4 text-lg">{t("profile.data")}</h2>
        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="name">
              {t("common.name")}
            </label>
            <input
              className="input"
              id="name"
              name="name"
              defaultValue={user.name}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="email">
              {t("auth.email")}
            </label>
            <input
              className="input"
              id="email"
              name="email"
              type="email"
              defaultValue={user.email}
              required
            />
            <p className="mt-1 text-xs text-faint">
              {t("profile.emailHint")}
            </p>
          </div>
          <div>
            <label className="label" htmlFor="instrument">
              {t("profile.instrument")}
            </label>
            <input
              className="input"
              id="instrument"
              name="instrument"
              defaultValue={instrument ?? ""}
              list="instruments"
              placeholder={t("profile.instrumentPlaceholder")}
            />
            <datalist id="instruments">
              {instrumentSuggestions.map((i) => (
                <option key={i} value={i} />
              ))}
            </datalist>
          </div>
          <LocaleSelect id="locale" value={normalizeLocale(user.locale)} defaultLocale={defaultLocale} />
        </div>
      </section>

      <section className="card p-5">
        <h2 className="headline mb-4 text-lg">{t("profile.notifications")}</h2>
        <NotifyMatrix
          settings={settings}
          digestEnabled={user.digestEnabled}
          channel={channel}
          deviceCount={deviceCount}
        />
      </section>

      <FormMsg state={state} />
      <SubmitButton>{t("profile.save")}</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const t = useT();
  const [state, action] = useActionState(changePassword, initial);
  // Push-Abo DIESES Geräts mitschicken: Beim Passwortwechsel werden die Abos
  // der anderen (abgemeldeten) Geräte entfernt, dieses bleibt.
  const [pushEndpoint, setPushEndpoint] = useState("");
  useEffect(() => {
    currentSubscription()
      .then((sub) => setPushEndpoint(sub?.endpoint ?? ""))
      .catch(() => {});
  }, []);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="pushEndpoint" value={pushEndpoint} />
      <div>
        <label className="label" htmlFor="current">
          {t("profile.password.current")}
        </label>
        <input
          className="input"
          id="current"
          name="current"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      <div>
        <label className="label" htmlFor="next">
          {t("profile.password.new")}
        </label>
        <input
          className="input"
          id="next"
          name="next"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </div>
      <div>
        <label className="label" htmlFor="repeat">
          {t("profile.password.repeat")}
        </label>
        <input
          className="input"
          id="repeat"
          name="repeat"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </div>
      <FormMsg state={state} />
      <SubmitButton>{t("profile.password.submit")}</SubmitButton>
    </form>
  );
}
