"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { pushSupport, currentSubscription, subscribe } from "@/lib/push-client";
import { savePushSubscription, removePushSubscription } from "@/lib/actions/push";
import { useT } from "@/lib/i18n/client";

const SPEICHER_KEY = "bandmate.pushPrompt";

function weggeklickt(): boolean {
  try {
    return localStorage.getItem(SPEICHER_KEY) === "aus";
  } catch {
    return false;
  }
}

function merkeWeggeklickt() {
  try {
    localStorage.setItem(SPEICHER_KEY, "aus");
  } catch {
    // ohne localStorage erscheint die Karte eben wieder — harmlos
  }
}

/**
 * Einmalige, wegklickbare Einladung auf dem Dashboard, Push auf diesem Gerät
 * zu aktivieren. Fragt NICHT von selbst nach der Berechtigung — erst nach
 * Tippen auf „Aktivieren“. Erscheint nur, wo es auch funktioniert.
 */
export function PushPrompt({ publicKey }: { publicKey: string }) {
  const t = useT();
  const router = useRouter();
  const [sichtbar, setSichtbar] = useState(false);
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);

  useEffect(() => {
    let aktiv = true;
    (async () => {
      if (weggeklickt() || pushSupport() !== "ok") return;
      if (Notification.permission !== "default") return;
      const sub = await currentSubscription().catch(() => null);
      if (aktiv && !sub) setSichtbar(true);
    })();
    return () => {
      aktiv = false;
    };
  }, []);

  if (!sichtbar) return null;

  async function aktivieren() {
    setFehler(null);
    setLaeuft(true);
    try {
      const ergebnis = await subscribe(publicKey);
      if (!ergebnis) {
        // abgelehnt — nicht weiter nerven
        merkeWeggeklickt();
        setSichtbar(false);
        return;
      }
      const r = await savePushSubscription(ergebnis.sub.toJSON());
      if (!r.ok) {
        setFehler(r.error);
        return;
      }
      if (ergebnis.ersetzt && ergebnis.ersetzt !== ergebnis.sub.endpoint) {
        await removePushSubscription(ergebnis.ersetzt);
      }
      setSichtbar(false);
      router.refresh();
    } catch (err) {
      console.error("[push] Aktivieren fehlgeschlagen:", err);
      setFehler(t("profile.push.promptFailed"));
    } finally {
      setLaeuft(false);
    }
  }

  function neinDanke() {
    merkeWeggeklickt();
    setSichtbar(false);
  }

  return (
    <section className="card mt-6 flex flex-wrap items-center gap-3 p-4">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{t("profile.push.promptTitle")}</p>
        <p className="text-sm text-mute">
          {t("profile.push.promptText")}
        </p>
        {fehler && <p className="mt-1 text-sm text-red-300">{fehler}</p>}
      </div>
      <div className="flex gap-2">
        <button type="button" className="btn btn-primary btn-sm" onClick={aktivieren} disabled={laeuft}>
          {laeuft ? t("profile.push.activating") : t("profile.push.activate")}
        </button>
        <button type="button" className="btn btn-sm" onClick={neinDanke} disabled={laeuft}>
          {t("profile.push.decline")}
        </button>
      </div>
    </section>
  );
}
