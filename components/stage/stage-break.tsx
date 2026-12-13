"use client";

import { useEffect, useRef, useState } from "react";
import { formatCountdown } from "@/lib/stage";
import { useT } from "@/lib/i18n/client";

/**
 * Countdown-Steuerung einer Pause. Startet erst auf Tipp (die Pause beginnt
 * selten in der Sekunde, in der man herblättert) und zählt über null hinaus ins
 * Plus, weil Pausen praktisch immer überziehen. Wiederverwendet von der vollen
 * Pausen-Seite und der Notenpult-Ansicht.
 */
export function BreakTimer({
  breakSeconds,
  compact = false,
}: {
  breakSeconds: number | null;
  compact?: boolean;
}) {
  const t = useT();
  const planned = breakSeconds ?? 0;
  const [remaining, setRemaining] = useState<number | null>(null); // null = nicht gestartet
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setRemaining(planned);
    timerRef.current = setInterval(() => {
      setRemaining((r) => (r == null ? r : r - 1));
    }, 1000);
  };

  const running = remaining != null;
  const over = running && remaining! < 0;
  const countSize = compact ? "text-5xl sm:text-6xl" : "text-7xl sm:text-9xl";
  const plannedSize = compact ? "text-4xl sm:text-5xl" : "text-6xl sm:text-7xl";

  if (!running) {
    return (
      <div className="flex flex-col items-center gap-4">
        <p className={`mono-display text-mute ${plannedSize}`}>
          {planned > 0 ? t("stage.breakPage.minutes", { minutes: Math.round(planned / 60) }) : "—"}
        </p>
        <button type="button" className="btn btn-primary text-lg" onClick={startTimer}>
          {t("stage.breakPage.start")}
        </button>
      </div>
    );
  }

  return (
    <p
      className={`mono-display font-bold tabular-nums ${countSize} ${
        over ? "text-red-400" : "text-ink"
      }`}
    >
      {formatCountdown(remaining!)}
    </p>
  );
}

/**
 * Volle Pausen-Seite: Countdown plus „Weiter mit …" (nennt den nächsten Song).
 */
export function StageBreak({
  breakSeconds,
  label,
  nextSong,
}: {
  breakSeconds: number | null;
  label: string | null;
  nextSong: string | null;
}) {
  const t = useT();
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 p-8 text-center">
      <span className="text-sm uppercase tracking-widest text-faint">{t("stage.breakPage.title")}</span>
      {label && <p className="text-xl text-mute">{label}</p>}

      <BreakTimer breakSeconds={breakSeconds} />

      {nextSong && (
        <p className="mt-4 text-lg text-mute">
          {t("stage.breakPage.nextWith")} <span className="font-semibold text-ink">{nextSong}</span>
        </p>
      )}
    </div>
  );
}
