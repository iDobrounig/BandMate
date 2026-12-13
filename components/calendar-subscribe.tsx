"use client";

import { useState } from "react";
import { IconCalendar } from "@/components/icons";
import { useT } from "@/lib/i18n/client";

// Platzhalter-Marker, an dem der Einleitungssatz für das <strong> geteilt wird.
const MARK = "\u0001";

/**
 * Zeigt die Abo-URL des ICS-Feeds mit Kopier-Button. Die absolute URL wird
 * clientseitig aus window.location gebaut, falls keine APP_URL gesetzt ist.
 */
export function CalendarSubscribe({
  feedPath,
  appUrl,
}: {
  feedPath: string;
  appUrl: string | null;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const url = `${appUrl || (typeof window !== "undefined" ? window.location.origin : "")}${feedPath}`;

  return (
    <div className="relative">
      <button
        type="button"
        className="btn inline-flex items-center gap-2"
        onClick={() => setOpen((v) => !v)}
      >
        <IconCalendar className="size-4" />
        {t("events.calendar.subscribe")}
      </button>
      {open && (
        <div className="card absolute right-0 z-30 mt-2 w-80 space-y-2 p-4 text-left text-sm sm:w-96">
          <p className="text-mute">
            {t("events.calendar.intro", { subscription: MARK })
              .split(MARK)
              .flatMap((part, i) => [
                i > 0 ? <strong key="kw">{t("events.calendar.introKeyword")}</strong> : null,
                part,
              ])}
          </p>
          <div className="flex gap-2">
            <input
              className="input mono-display flex-1 text-xs"
              readOnly
              value={url}
              onFocus={(e) => e.currentTarget.select()}
            />
            <button
              type="button"
              className="btn btn-sm"
              onClick={async () => {
                await navigator.clipboard.writeText(url);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              {copied ? t("events.calendar.copied") : t("events.calendar.copy")}
            </button>
          </div>
          <p className="text-xs text-faint">
            {t("events.calendar.secretWarning")}
          </p>
        </div>
      )}
    </div>
  );
}
