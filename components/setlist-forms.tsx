"use client";

import Link from "next/link";
import { useActionState, useTransition } from "react";
import {
  createSetlist,
  updateSetlist,
  deleteSetlist,
} from "@/lib/actions/setlists";
import type { FormState } from "@/lib/actions/auth";
import { SubmitButton, FormMsg } from "@/components/form";
import { IconPrint } from "@/components/icons";
import type { Setlist } from "@/lib/db/schema";
import { useT } from "@/lib/i18n/client";

const initial: FormState = {};

export function SetlistForm({ setlist }: { setlist?: Setlist }) {
  const t = useT();
  const isEdit = Boolean(setlist);
  const [state, action] = useActionState(
    isEdit ? updateSetlist : createSetlist,
    initial
  );

  return (
    <form action={action} className="space-y-4">
      {isEdit && <input type="hidden" name="setlistId" value={setlist!.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="sl-name">{t("setlists.form.name")}</label>
          <input
            id="sl-name"
            className="input"
            name="name"
            defaultValue={setlist?.name ?? ""}
            placeholder={t("setlists.form.namePlaceholder")}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="sl-eventDate">{t("setlists.form.date")}</label>
          <input
            id="sl-eventDate"
            className="input"
            name="eventDate"
            type="date"
            defaultValue={setlist?.eventDate ?? ""}
          />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="sl-notes">{t("setlists.form.notes")}</label>
        <textarea
          id="sl-notes"
          className="input min-h-16"
          name="notes"
          defaultValue={setlist?.notes ?? ""}
          placeholder={t("setlists.form.notesPlaceholder")}
        />
      </div>
      <div>
        <label className="label" htmlFor="sl-target">{t("setlists.form.target")}</label>
        <input
          id="sl-target"
          className="input"
          name="targetMinutes"
          type="number"
          inputMode="numeric"
          min="0"
          defaultValue={setlist?.targetSeconds ? Math.round(setlist.targetSeconds / 60) : ""}
          placeholder={t("setlists.form.targetPlaceholder")}
        />
        <p className="mt-1 text-xs text-faint">
          {t("setlists.form.targetHint")}
        </p>
      </div>
      <FormMsg state={state} />
      <SubmitButton>{isEdit ? t("common.save") : t("setlists.form.create")}</SubmitButton>
    </form>
  );
}

export function DeleteSetlistButton({
  setlistId,
  name,
}: {
  setlistId: number;
  name: string;
}) {
  const t = useT();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className="btn btn-sm btn-danger"
      onClick={() => {
        if (
          confirm(t("setlists.detail.confirmTrash", { name }))
        )
          startTransition(() => deleteSetlist(setlistId));
      }}
    >
      {t("setlists.detail.trash")}
    </button>
  );
}

export function PrintButton() {
  const t = useT();
  return (
    <button type="button" className="btn" onClick={() => window.print()} aria-label={t("setlists.print.button")}>
      <IconPrint className="size-4" />
      <span className="hidden sm:inline">{t("setlists.print.button")}</span>
    </button>
  );
}

export function PrintViewSwitcher({
  setlistId,
  active,
}: {
  setlistId: number;
  active: "voll" | "kompakt";
}) {
  const t = useT();
  const tabs = [
    { key: "voll" as const, label: t("setlists.print.full"), href: `/setlisten/${setlistId}/druck` },
    { key: "kompakt" as const, label: t("setlists.print.compact"), href: `/setlisten/${setlistId}/druck-kompakt` },
  ];
  return (
    <div className="inline-flex rounded-full border border-line bg-raise p-0.5 text-sm">
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          className={
            tab.key === active
              ? "rounded-full bg-accent px-3 py-1 font-semibold text-[#1a1508]"
              : "rounded-full px-3 py-1 text-mute transition hover:text-ink"
          }
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
