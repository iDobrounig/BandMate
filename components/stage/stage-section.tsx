"use client";

import { useT } from "@/lib/i18n/client";

/** Trenner-Seite für eine Set-Überschrift. */
export function StageSection({ label }: { label: string | null }) {
  const t = useT();
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
      <span className="text-sm uppercase tracking-widest text-faint">{t("stage.set")}</span>
      <h2 className="headline text-5xl sm:text-7xl">{label ?? t("stage.set")}</h2>
    </div>
  );
}
