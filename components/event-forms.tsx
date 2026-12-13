"use client";

import { useActionState, useState, useTransition } from "react";
import { createEvent, updateEvent, updateEventSeries, deleteEvent } from "@/lib/actions/events";
import type { FormState } from "@/lib/actions/auth";
import { SubmitButton, FormMsg } from "@/components/form";
import type { BandEvent, EventKind } from "@/lib/db/schema";
import { useT } from "@/lib/i18n/client";

const initial: FormState = {};

export function EventForm({
  event,
  setlistOptions,
}: {
  event?: BandEvent;
  setlistOptions: { id: number; name: string }[];
}) {
  const t = useT();
  const isEdit = Boolean(event);
  const [state, action] = useActionState(isEdit ? updateEvent : createEvent, initial);
  const [kind, setKind] = useState<EventKind>(event?.kind ?? "rehearsal");
  const [repeat, setRepeat] = useState(false);

  return (
    <form action={action} className="space-y-4">
      {isEdit && <input type="hidden" name="eventId" value={event!.id} />}

      <div className="flex gap-2">
        {(["rehearsal", "gig"] as const).map((value) => (
          <label
            key={value}
            className={`btn btn-sm cursor-pointer ${
              kind === value
                ? value === "gig"
                  ? "border-accent bg-accent/15 text-accent-hi"
                  : "border-sky-500/60 bg-sky-500/15 text-sky-300"
                : ""
            }`}
          >
            <input
              type="radio"
              name="kind"
              value={value}
              checked={kind === value}
              onChange={() => setKind(value)}
              className="sr-only"
            />
            {t(`status.event.${value}`)}
          </label>
        ))}
      </div>

      <div>
        <label className="label" htmlFor="ev-title">{t("events.form.titleLabel")}</label>
        <input
          id="ev-title"
          className="input"
          name="title"
          defaultValue={event?.title ?? ""}
          placeholder={
            kind === "gig"
              ? t("events.form.titlePlaceholderGig")
              : t("events.form.titlePlaceholderRehearsal")
          }
          required
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="ev-date">{t("events.form.date")}</label>
          <input
            id="ev-date"
            className="input"
            name="date"
            type="date"
            defaultValue={event?.date ?? ""}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="ev-startTime">
            {kind === "gig" ? t("events.form.loadInOptional") : t("events.form.timeOptional")}
          </label>
          <input
            id="ev-startTime"
            className="input"
            name="startTime"
            type="time"
            defaultValue={event?.startTime ?? ""}
          />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="ev-location">{t("events.form.locationOptional")}</label>
        <input
          id="ev-location"
          className="input"
          name="location"
          defaultValue={event?.location ?? ""}
          placeholder={t("events.form.locationPlaceholder")}
        />
      </div>
      <div>
        <label className="label" htmlFor="ev-setlistId">{t("events.form.setlistOptional")}</label>
        <select
          id="ev-setlistId"
          className="input"
          name="setlistId"
          defaultValue={event?.setlistId ?? ""}
        >
          <option value="">{t("events.form.noSetlist")}</option>
          {setlistOptions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="ev-notes">{t("events.form.notes")}</label>
        <textarea
          id="ev-notes"
          className="input min-h-16"
          name="notes"
          defaultValue={event?.notes ?? ""}
        />
      </div>

      {kind === "gig" && (
        <div className="space-y-4 rounded-lg border border-line-soft p-3">
          <p className="label !mb-0">{t("events.form.logistics")}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="ev-soundcheck">{t("events.form.soundcheck")}</label>
              <input
                id="ev-soundcheck"
                className="input"
                name="soundcheckTime"
                type="time"
                defaultValue={event?.soundcheckTime ?? ""}
              />
            </div>
            <div>
              <label className="label" htmlFor="ev-stage">{t("events.form.stage")}</label>
              <input
                id="ev-stage"
                className="input"
                name="stageTime"
                type="time"
                defaultValue={event?.stageTime ?? ""}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="ev-contactName">{t("events.form.contactName")}</label>
              <input
                id="ev-contactName"
                className="input"
                name="contactName"
                defaultValue={event?.contactName ?? ""}
                placeholder={t("events.form.contactNamePlaceholder")}
              />
            </div>
            <div>
              <label className="label" htmlFor="ev-contactPhone">{t("events.form.contactPhone")}</label>
              <input
                id="ev-contactPhone"
                className="input"
                name="contactPhone"
                type="tel"
                defaultValue={event?.contactPhone ?? ""}
                placeholder={t("events.form.contactPhonePlaceholder")}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="ev-fee">{t("events.form.fee")}</label>
              <input
                id="ev-fee"
                className="input"
                name="fee"
                type="number"
                step="0.01"
                inputMode="decimal"
                defaultValue={event?.fee ?? ""}
                placeholder={t("events.form.feePlaceholder")}
              />
            </div>
            <div>
              <label className="label" htmlFor="ev-feeExtras">{t("events.form.feeExtras")}</label>
              <input
                id="ev-feeExtras"
                className="input"
                name="feeExtras"
                defaultValue={event?.feeExtras ?? ""}
                placeholder={t("events.form.feeExtrasPlaceholder")}
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="ev-travel">{t("events.form.travel")}</label>
            <textarea
              id="ev-travel"
              className="input min-h-16"
              name="travelNotes"
              defaultValue={event?.travelNotes ?? ""}
            />
          </div>
          <div>
            <label className="label" htmlFor="ev-backline">{t("events.form.backline")}</label>
            <textarea
              id="ev-backline"
              className="input min-h-16"
              name="backlineNotes"
              defaultValue={event?.backlineNotes ?? ""}
            />
          </div>
        </div>
      )}

      {!isEdit && (
        <div className="space-y-2 rounded-lg border border-line-soft p-3">
          <label className="flex items-center gap-2 text-sm text-mute">
            <input
              type="checkbox"
              name="repeatWeekly"
              checked={repeat}
              onChange={(e) => setRepeat(e.target.checked)}
              className="size-4 accent-(--color-accent)"
            />
            {t("events.form.repeatWeekly")}
          </label>
          {repeat && (
            <div>
              <label className="label" htmlFor="ev-repeatUntil">{t("events.form.repeatUntil")}</label>
              <input
                id="ev-repeatUntil"
                className="input"
                name="repeatUntil"
                type="date"
                required
              />
              <p className="mt-1 text-xs text-faint">
                {t("events.form.repeatHint")}
              </p>
            </div>
          )}
        </div>
      )}

      <label className="flex items-center gap-2 text-sm text-mute">
        <input
          type="checkbox"
          name="sendMail"
          // Beim Anlegen vorausgewählt; beim Bearbeiten ebenfalls, aber die
          // Mail geht nur raus, wenn sich wirklich Datum, Uhrzeit oder Ort
          // geändert hat (siehe updateEvent).
          defaultChecked
          className="size-4 accent-(--color-accent)"
        />
        {isEdit ? t("events.form.notifyEdit") : t("events.form.notifyNew")}
      </label>

      <FormMsg state={state} />
      <SubmitButton>{isEdit ? t("common.save") : t("events.form.create")}</SubmitButton>
    </form>
  );
}

export function EventSeriesForm({
  event,
  futureCount,
}: {
  event: BandEvent;
  futureCount: number;
}) {
  const t = useT();
  const [state, action] = useActionState(updateEventSeries, initial);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="eventId" value={event.id} />
      <div>
        <label className="label" htmlFor="ser-startTime">
          {event.kind === "gig" ? t("events.form.loadInOptional") : t("events.form.timeOptional")}
        </label>
        <input
          id="ser-startTime"
          className="input"
          name="startTime"
          type="time"
          defaultValue={event.startTime ?? ""}
        />
      </div>
      <div>
        <label className="label" htmlFor="ser-location">{t("events.form.locationOptional")}</label>
        <input
          id="ser-location"
          className="input"
          name="location"
          defaultValue={event.location ?? ""}
          placeholder={t("events.form.locationPlaceholder")}
        />
      </div>
      <div>
        <label className="label" htmlFor="ser-notes">{t("events.form.notes")}</label>
        <textarea
          id="ser-notes"
          className="input min-h-16"
          name="notes"
          defaultValue={event.notes ?? ""}
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-mute">
        <input
          type="checkbox"
          name="sendMail"
          defaultChecked
          className="size-4 accent-(--color-accent)"
        />
        {t("events.form.seriesNotify")}
      </label>

      <FormMsg state={state} />
      <SubmitButton disabled={futureCount === 0}>
        {t("events.form.seriesSave", { count: futureCount })}
      </SubmitButton>
    </form>
  );
}

export function DeleteEventButtons({
  eventId,
  isSeries,
}: {
  eventId: number;
  isSeries: boolean;
}) {
  const t = useT();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        disabled={pending}
        className="btn btn-sm btn-danger"
        onClick={() => {
          if (confirm(t("events.form.deleteConfirm")))
            startTransition(() => deleteEvent(eventId, "single"));
        }}
      >
        {isSeries ? t("events.form.deleteOnly") : t("events.form.deleteToTrash")}
      </button>
      {isSeries && (
        <button
          type="button"
          disabled={pending}
          className="btn btn-sm btn-danger"
          onClick={() => {
            if (confirm(t("events.form.deleteSeriesConfirm")))
              startTransition(() => deleteEvent(eventId, "series"));
          }}
        >
          {t("events.form.deleteSeries")}
        </button>
      )}
    </div>
  );
}
