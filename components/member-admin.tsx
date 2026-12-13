"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import {
  createUser,
  updateUser,
  setUserPassword,
  toggleUserActive,
  setUserRole,
} from "@/lib/actions/users";
import type { FormState } from "@/lib/actions/auth";
import { SubmitButton, FormMsg } from "@/components/form";
import { NotifyMatrix } from "@/components/notify-matrix";
import type { SettingsMap } from "@/lib/notifications";
import type { BandMemberAdminRow } from "@/lib/queries";
import { useT } from "@/lib/i18n/client";

const initial: FormState = {};

export function NewMemberForm({ instrumentSuggestions }: { instrumentSuggestions: string[] }) {
  const t = useT();
  const [state, action] = useActionState(createUser, initial);
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="ma-name">{t("common.name")}</label>
          <input id="ma-name" className="input" name="name" required />
        </div>
        <div>
          <label className="label" htmlFor="ma-email">{t("auth.email")}</label>
          <input id="ma-email" className="input" name="email" type="email" required />
        </div>
        <div>
          <label className="label" htmlFor="ma-password">{t("members.form.startPassword")}</label>
          <input
            id="ma-password"
            className="input"
            name="password"
            type="text"
            minLength={8}
            required
            placeholder={t("members.form.startPasswordPlaceholder")}
          />
        </div>
        <div>
          <label className="label" htmlFor="ma-instrument">{t("members.form.instrument")}</label>
          <input
            id="ma-instrument"
            className="input"
            name="instrument"
            list="instruments-admin"
            placeholder={t("members.form.instrumentPlaceholder")}
          />
          <datalist id="instruments-admin">
            {instrumentSuggestions.map((i) => (
              <option key={i} value={i} />
            ))}
          </datalist>
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-mute">
        <input type="checkbox" name="role" value="admin" className="size-4 accent-(--color-accent)" />
        {t("members.form.grantAdmin")}
      </label>
      <FormMsg state={state} />
      <SubmitButton>{t("members.form.create")}</SubmitButton>
    </form>
  );
}

/** Stammdaten + Benachrichtigungen eines Mitglieds bearbeiten. */
function MemberDataForm({
  member,
  settings,
  pushAvailable,
  instrumentSuggestions,
}: {
  instrumentSuggestions: string[];
  member: BandMemberAdminRow;
  settings: SettingsMap;
  /** Push am Server konfiguriert → Kanalwahl anzeigen. */
  pushAvailable: boolean;
}) {
  const t = useT();
  const [state, action] = useActionState(updateUser, initial);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="userId" value={member.id} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="me-name">{t("common.name")}</label>
          <input id="me-name" className="input" name="name" defaultValue={member.name} required />
        </div>
        <div>
          <label className="label" htmlFor="me-email">{t("auth.email")}</label>
          <input
            id="me-email"
            className="input"
            name="email"
            type="email"
            defaultValue={member.email}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="me-instrument">{t("members.form.instrument")}</label>
          <input
            id="me-instrument"
            className="input"
            name="instrument"
            defaultValue={member.instrument ?? ""}
            list="instruments-edit"
            placeholder={t("members.form.instrumentPlaceholder")}
          />
          <datalist id="instruments-edit">
            {instrumentSuggestions.map((i) => (
              <option key={i} value={i} />
            ))}
          </datalist>
        </div>
      </div>
      <div className="border-t border-line-soft pt-4">
        <h3 className="label">{t("members.form.notifications")}</h3>
        <NotifyMatrix
          settings={settings}
          digestEnabled={member.digestEnabled}
          channel={pushAvailable ? member.notifyChannel : undefined}
        />
      </div>
      <FormMsg state={state} />
      <SubmitButton>{t("common.save")}</SubmitButton>
    </form>
  );
}

/** Passwort eines Mitglieds neu setzen. */
function ResetPasswordForm({ userId }: { userId: number }) {
  const t = useT();
  const [state, action] = useActionState(setUserPassword, initial);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="userId" value={userId} />
      <input
        className="input max-w-48"
        name="password"
        type="text"
        minLength={8}
        placeholder={t("members.form.newPassword")}
        required
      />
      <SubmitButton className="btn" pendingText={t("members.form.setPasswordPending")}>
        {t("members.form.setPassword")}
      </SubmitButton>
      <FormMsg state={state} />
    </form>
  );
}

/**
 * Vollständiges Admin-Panel für ein Mitglied (Bearbeiten-Seite). Bündelt
 * Stammdaten, Passwort, Rolle und Bandzugehörigkeit. Für das eigene Konto
 * (`isSelf`) entfallen Rollen- und Entfernen-Aktionen.
 */
export function MemberEditPanel({
  member,
  settings,
  isSelf,
  pushAvailable,
  instrumentSuggestions,
}: {
  instrumentSuggestions: string[];
  member: BandMemberAdminRow;
  settings: SettingsMap;
  isSelf: boolean;
  pushAvailable: boolean;
}) {
  const t = useT();
  const router = useRouter();
  const isAdmin = member.role === "band_admin";

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <h2 className="headline mb-4 text-lg">{t("members.panel.data")}</h2>
        <MemberDataForm
          member={member}
          settings={settings}
          pushAvailable={pushAvailable}
          instrumentSuggestions={instrumentSuggestions}
        />
      </section>

      <section className="card p-5">
        <h2 className="headline mb-1 text-lg">{t("members.panel.passwordTitle")}</h2>
        <p className="mb-4 text-sm text-mute">
          {t("members.panel.passwordText", { name: member.name })}
        </p>
        <ResetPasswordForm userId={member.id} />
      </section>

      {!isSelf && (
        <section className="card p-5">
          <h2 className="headline mb-1 text-lg">{t("members.panel.roleTitle")}</h2>
          <p className="mb-4 text-sm text-mute">
            {isAdmin ? t("members.panel.roleAdminText") : t("members.panel.roleMemberText")}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn"
              onClick={() => {
                // Nur das Vergeben ist die zerstörende Richtung (voller Zugriff
                // auf Mitgliederverwaltung) — Entziehen läuft ohne Rückfrage.
                if (!isAdmin && !confirm(t("members.panel.confirmGrant", { name: member.name }))) return;
                void setUserRole(member.id, isAdmin ? "member" : "band_admin");
              }}
            >
              {isAdmin ? t("members.panel.revoke") : t("members.panel.grant")}
            </button>
            <button
              type="button"
              // Nur das Entfernen aus der Band ist die zerstörende Richtung.
              className={`btn ${member.active ? "btn-danger" : ""}`}
              onClick={async () => {
                if (member.active && !confirm(t("members.panel.confirmRemove", { name: member.name }))) return;
                await toggleUserActive(member.id);
                if (member.active) router.push("/mitglieder");
              }}
            >
              {member.active ? t("members.panel.remove") : t("members.panel.readd")}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
