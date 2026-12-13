"use client";

import { useState } from "react";
import { useT } from "@/lib/i18n/client";
import {
  NOTIFY_CHANNEL_ORDER,
  NOTIFY_KINDS,
  NOTIFY_KIND_ORDER,
} from "@/lib/constants";
import type { SettingsMap } from "@/lib/notifications";
import type { NotifyChannel } from "@/lib/db/schema";

/**
 * Benachrichtigungs-Einstellungen je Ereignistyp.
 *
 * Löst den alten einen Schalter ab: Wer nur den Vorschlags-Spam loswerden
 * wollte, verlor damit auch jede Gig-Ankündigung — und drehte irgendwann alles
 * ab. Die Felder heißen `notify_<kind>`, gelesen von readSettingsForm().
 */
export function NotifyMatrix({
  settings,
  digestEnabled,
  idPrefix = "",
  channel,
  deviceCount,
}: {
  settings: SettingsMap;
  digestEnabled: boolean;
  idPrefix?: string;
  /** Kanalwahl (Feld `notifyChannel`). Fehlt sie, ist Push am Server aus → keine Auswahl. */
  channel?: NotifyChannel;
  /** Aktive Push-Geräte der Person — nur auf der eigenen Profilseite bekannt. */
  deviceCount?: number;
}) {
  const t = useT();
  const zeigeDigestHinweis = NOTIFY_KIND_ORDER.some(
    (kind) => settings[kind] === "gesammelt"
  );

  return (
    <div className="space-y-4">
      {NOTIFY_KIND_ORDER.map((kind) => {
        const meta = NOTIFY_KINDS[kind];
        return (
          <div key={kind}>
            <p className="text-sm font-semibold">{t(`status.notifyKind.${kind}.label`)}</p>
            <p className="mb-2 text-xs text-faint">{t(`status.notifyKind.${kind}.hint`)}</p>
            <div className="flex flex-wrap gap-2">
              {meta.modes.map((mode) => {
                const id = `${idPrefix}notify-${kind}-${mode}`;
                return (
                  <label
                    key={mode}
                    htmlFor={id}
                    className="btn btn-sm cursor-pointer has-checked:border-accent has-checked:bg-accent/15 has-checked:text-accent-hi"
                    title={t(`status.notifyMode.${mode}.hint`)}
                  >
                    <input
                      type="radio"
                      id={id}
                      name={`notify_${kind}`}
                      value={mode}
                      defaultChecked={settings[kind] === mode}
                      className="sr-only"
                    />
                    {t(`status.notifyMode.${mode}.label`)}
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}

      {channel && (
        <ChannelChoice channel={channel} deviceCount={deviceCount} idPrefix={idPrefix} />
      )}

      <div className="border-t border-line-soft pt-4">
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            name="digestEnabled"
            defaultChecked={digestEnabled}
            className="mt-0.5 size-4 accent-(--color-accent)"
          />
          <span>
            <span className="font-semibold">Wochen-Digest am Sonntag</span>
            <span className="block text-xs text-faint">
              Was ansteht, worüber du noch nicht abgestimmt hast — und alles,
              was oben auf „Gesammelt" steht.
            </span>
          </span>
        </label>
        {zeigeDigestHinweis && !digestEnabled && (
          <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
            Du hast etwas auf „Gesammelt" gestellt, aber den Wochen-Digest
            abgeschaltet — diese Benachrichtigungen erreichen dich dann gar nicht.
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * WIE die „Sofort"-Nachrichten und Erinnerungen kommen. Die Matrix oben sagt,
 * OB. Der Wochen-Digest kommt immer per Mail.
 */
function ChannelChoice({
  channel,
  deviceCount,
  idPrefix,
}: {
  channel: NotifyChannel;
  deviceCount?: number;
  idPrefix: string;
}) {
  const t = useT();
  const [gewaehlt, setGewaehlt] = useState(channel);
  return (
    <div className="border-t border-line-soft pt-4">
      <p className="text-sm font-semibold">Wie sollen Benachrichtigungen kommen?</p>
      <p className="mb-2 text-xs text-faint">
        Push kommt auf jedes Gerät, auf dem du es aktiviert hast. Der Wochen-Digest kommt
        immer per Mail.
      </p>
      <div className="flex flex-wrap gap-2">
        {NOTIFY_CHANNEL_ORDER.map((c) => {
          const id = `${idPrefix}notify-channel-${c}`;
          return (
            <label
              key={c}
              htmlFor={id}
              className="btn btn-sm cursor-pointer has-checked:border-accent has-checked:bg-accent/15 has-checked:text-accent-hi"
              title={t(`status.notifyChannel.${c}.hint`)}
            >
              <input
                type="radio"
                id={id}
                name="notifyChannel"
                value={c}
                checked={gewaehlt === c}
                onChange={() => setGewaehlt(c)}
                className="sr-only"
              />
              {t(`status.notifyChannel.${c}.label`)}
            </label>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-faint">{t(`status.notifyChannel.${gewaehlt}.hint`)}</p>
      {gewaehlt === "push" && deviceCount === 0 && (
        <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          Auf keinem Gerät ist Push aktiv — du bekommst bis dahin weiter Mails.
        </p>
      )}
    </div>
  );
}
