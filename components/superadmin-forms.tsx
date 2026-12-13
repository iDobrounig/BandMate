"use client";

import { useActionState } from "react";
import { LocaleSelect } from "@/components/locale-select";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";
import {
  createBand,
  toggleBandActive,
  toggleUserGlobalActive,
  updateOwnAccount,
  changeOwnPassword,
  renameBand,
  saSetMembershipRole,
  saRemoveMembership,
  saAddMembership,
  saAddMemberByEmail,
  createUserGlobal,
  updateUserGlobal,
  setUserGlobalPassword,
} from "@/lib/actions/superadmin";
import { SubmitButton, FormMsg } from "@/components/form";
import type { BandRole } from "@/lib/db/schema";
import type { FormState } from "@/lib/actions/auth";
import { useT } from "@/lib/i18n/client";

const initial: FormState = {};

export function CreateBandForm() {
  const t = useT();
  const [state, action] = useActionState(createBand, initial);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="cb-band">{t("superadmin.create.bandName")}</label>
        <input id="cb-band" className="input" name="bandName" required placeholder={t("superadmin.create.bandNamePlaceholder")} />
      </div>
      <div className="border-t border-line-soft pt-4">
        <p className="mb-3 text-sm text-mute">{t("superadmin.create.firstAdmin")}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="cb-name">{t("common.name")}</label>
            <input id="cb-name" className="input" name="adminName" required />
          </div>
          <div>
            <label className="label" htmlFor="cb-email">{t("auth.email")}</label>
            <input id="cb-email" className="input" name="adminEmail" type="email" required />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="cb-pw">{t("superadmin.create.startPassword")}</label>
            <input
              id="cb-pw"
              className="input"
              name="adminPassword"
              type="text"
              minLength={8}
              required
              placeholder={t("superadmin.create.startPasswordPlaceholder")}
            />
          </div>
        </div>
      </div>
      <FormMsg state={state} />
      <SubmitButton>{t("superadmin.create.submit")}</SubmitButton>
    </form>
  );
}

export function ToggleBandButton({ bandId, active }: { bandId: number; active: boolean }) {
  const t = useT();
  return (
    <button
      type="button"
      className={`btn btn-sm ${active ? "btn-danger" : ""}`}
      onClick={() => {
        if (active && !confirm(t("superadmin.toggleBand.confirm"))) return;
        void toggleBandActive(bandId);
      }}
    >
      {active ? t("superadmin.toggleBand.deactivate") : t("superadmin.toggleBand.activate")}
    </button>
  );
}

export function ToggleUserButton({
  userId,
  active,
  isSelf,
}: {
  userId: number;
  active: boolean;
  isSelf: boolean;
}) {
  const t = useT();
  if (isSelf) return null;
  return (
    <button
      type="button"
      className={`btn btn-sm ${active ? "btn-danger" : ""}`}
      onClick={() => {
        if (active && !confirm(t("superadmin.toggleUser.confirm"))) return;
        void toggleUserGlobalActive(userId);
      }}
    >
      {active ? t("superadmin.toggleUser.block") : t("superadmin.toggleUser.unblock")}
    </button>
  );
}

// ---- Eigenes Konto --------------------------------------------------------

export function AccountForm({
  name,
  email,
  locale,
  defaultLocale,
}: {
  name: string;
  email: string;
  locale: string | null;
  defaultLocale: Locale;
}) {
  const t = useT();
  const [state, action] = useActionState(updateOwnAccount, initial);
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="acc-name">{t("common.name")}</label>
          <input id="acc-name" className="input" name="name" defaultValue={name} required />
        </div>
        <div>
          <label className="label" htmlFor="acc-email">{t("auth.email")}</label>
          <input id="acc-email" className="input" name="email" type="email" defaultValue={email} required />
        </div>
      </div>
      <LocaleSelect id="acc-locale" value={normalizeLocale(locale)} defaultLocale={defaultLocale} />
      <FormMsg state={state} />
      <SubmitButton className="btn btn-sm">{t("common.save")}</SubmitButton>
    </form>
  );
}

export function OwnPasswordForm() {
  const t = useT();
  const [state, action] = useActionState(changeOwnPassword, initial);
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="op-current">{t("superadmin.account.current")}</label>
          <input id="op-current" className="input" name="current" type="password" required />
        </div>
        <div>
          <label className="label" htmlFor="op-next">{t("superadmin.account.new")}</label>
          <input id="op-next" className="input" name="next" type="password" minLength={8} required />
        </div>
        <div>
          <label className="label" htmlFor="op-repeat">{t("superadmin.account.repeat")}</label>
          <input id="op-repeat" className="input" name="repeat" type="password" minLength={8} required />
        </div>
      </div>
      <FormMsg state={state} />
      <SubmitButton className="btn btn-sm">{t("superadmin.account.passwordSubmit")}</SubmitButton>
    </form>
  );
}

// ---- Band-Detail ----------------------------------------------------------

export function RenameBandForm({ bandId, name }: { bandId: number; name: string }) {
  const t = useT();
  const [state, action] = useActionState(renameBand, initial);
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="bandId" value={bandId} />
      <div className="min-w-56 flex-1">
        <label className="label" htmlFor="rb-name">{t("superadmin.create.bandName")}</label>
        <input id="rb-name" className="input" name="name" defaultValue={name} required />
      </div>
      <SubmitButton className="btn btn-sm">{t("common.save")}</SubmitButton>
      <FormMsg state={state} />
    </form>
  );
}

export function MemberRoleSelect({
  bandId,
  userId,
  role,
}: {
  bandId: number;
  userId: number;
  role: BandRole;
}) {
  const t = useT();
  return (
    <select
      className="input max-w-40"
      defaultValue={role}
      onChange={(e) => saSetMembershipRole(bandId, userId, e.target.value as BandRole)}
    >
      <option value="member">{t("members.roles.member")}</option>
      <option value="band_admin">{t("members.roles.bandAdmin")}</option>
    </select>
  );
}

export function MembershipRemoveButton({
  bandId,
  userId,
  active,
  role,
}: {
  bandId: number;
  userId: number;
  active: boolean;
  role: BandRole;
}) {
  const t = useT();
  return (
    <button
      type="button"
      className={`btn btn-sm ${active ? "btn-danger" : ""}`}
      onClick={() => {
        if (active) {
          if (!confirm(t("superadmin.band.confirmRemove"))) return;
          void saRemoveMembership(bandId, userId);
        } else {
          void saAddMembership(bandId, userId, role);
        }
      }}
    >
      {active ? t("superadmin.band.remove") : t("superadmin.band.add")}
    </button>
  );
}

export function AddMemberByEmailForm({ bandId }: { bandId: number }) {
  const t = useT();
  const [state, action] = useActionState(saAddMemberByEmail, initial);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="bandId" value={bandId} />
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <input className="input" name="email" type="email" required placeholder={t("superadmin.band.emailPlaceholder")} />
        <label className="flex items-center gap-2 text-sm text-mute">
          <input type="checkbox" name="role" value="admin" className="size-4 accent-(--color-accent)" />
          {t("superadmin.band.asAdmin")}
        </label>
      </div>
      <SubmitButton className="btn btn-sm">{t("superadmin.band.add")}</SubmitButton>
      <FormMsg state={state} />
    </form>
  );
}

// ---- Nutzer-Detail & Anlage ----------------------------------------------

type BandOption = { id: number; name: string };

export function CreateUserGlobalForm({ bands }: { bands: BandOption[] }) {
  const t = useT();
  const [state, action] = useActionState(createUserGlobal, initial);
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="cu-name">{t("common.name")}</label>
          <input id="cu-name" className="input" name="name" required />
        </div>
        <div>
          <label className="label" htmlFor="cu-email">{t("auth.email")}</label>
          <input id="cu-email" className="input" name="email" type="email" required />
        </div>
        <div>
          <label className="label" htmlFor="cu-pw">{t("superadmin.users.startPassword")}</label>
          <input id="cu-pw" className="input" name="password" type="text" minLength={8} required placeholder={t("superadmin.users.startPasswordPlaceholder")} />
        </div>
        <div>
          <label className="label" htmlFor="cu-band">{t("superadmin.users.createBand")}</label>
          <div className="flex gap-2">
            <select id="cu-band" className="input" name="bandId" defaultValue="">
              <option value="">{t("superadmin.users.noneOption")}</option>
              {bands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
            <select className="input max-w-36" name="role" defaultValue="member">
              <option value="member">{t("members.roles.member")}</option>
              <option value="band_admin">{t("members.roles.bandAdmin")}</option>
            </select>
          </div>
        </div>
      </div>
      <FormMsg state={state} />
      <SubmitButton>{t("superadmin.users.createSubmit")}</SubmitButton>
    </form>
  );
}

export function UserEditForm({ userId, name, email }: { userId: number; name: string; email: string }) {
  const t = useT();
  const [state, action] = useActionState(updateUserGlobal, initial);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="userId" value={userId} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="ue-name">{t("common.name")}</label>
          <input id="ue-name" className="input" name="name" defaultValue={name} required />
        </div>
        <div>
          <label className="label" htmlFor="ue-email">{t("auth.email")}</label>
          <input id="ue-email" className="input" name="email" type="email" defaultValue={email} required />
        </div>
      </div>
      <FormMsg state={state} />
      <SubmitButton className="btn btn-sm">{t("common.save")}</SubmitButton>
    </form>
  );
}

export function UserPasswordForm({ userId }: { userId: number }) {
  const t = useT();
  const [state, action] = useActionState(setUserGlobalPassword, initial);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="userId" value={userId} />
      <input className="input max-w-48" name="password" type="text" minLength={8} placeholder={t("superadmin.users.newPassword")} required />
      <SubmitButton className="btn btn-sm">{t("superadmin.users.setPassword")}</SubmitButton>
      <FormMsg state={state} />
    </form>
  );
}

/** Nutzer-Detail: einer Band zuweisen (bandId aus Dropdown, Rolle wählbar). */
export function AssignToBandControl({ userId, bands }: { userId: number; bands: BandOption[] }) {
  const t = useT();
  if (bands.length === 0) {
    return <p className="text-sm text-faint">{t("superadmin.users.allBands")}</p>;
  }
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      action={(fd) => {
        const bandId = Number(fd.get("bandId"));
        const role = (fd.get("role") as BandRole) ?? "member";
        if (bandId) void saAddMembership(bandId, userId, role);
      }}
    >
      <select className="input" name="bandId" required defaultValue="">
        <option value="" disabled>{t("superadmin.users.chooseBand")}</option>
        {bands.map((b) => (
          <option key={b.id} value={b.id}>{b.name}</option>
        ))}
      </select>
      <select className="input max-w-36" name="role" defaultValue="member">
        <option value="member">{t("members.roles.member")}</option>
        <option value="band_admin">{t("members.roles.bandAdmin")}</option>
      </select>
      <SubmitButton className="btn btn-sm">{t("superadmin.users.assign")}</SubmitButton>
    </form>
  );
}
