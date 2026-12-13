import { redirect } from "next/navigation";
import { requireUser, fetchMemberships } from "@/lib/auth";
import { setActiveBand } from "@/lib/actions/bands";
import { IconRepeat } from "@/components/icons";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("auth.pickBand.title") };
}

export default async function BandWaehlenPage() {
  const t = await getT();
  const user = await requireUser();
  const memberships = await fetchMemberships(user.id);

  // Keine Band → dorthin, wo requireBandContext ohnehin hinleiten würde.
  if (memberships.length === 0) {
    redirect(user.isSuperAdmin ? "/verwaltung" : "/keine-band");
  }

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="mono-display text-xs uppercase tracking-[0.4em] text-accent">
            ● rec
          </p>
          <h1 className="headline mt-2 text-3xl">{t("auth.pickBand.heading")}</h1>
          <p className="mt-2 text-sm text-mute">
            {t("auth.pickBand.intro")}
          </p>
        </div>
        <div className="card p-3">
          <ul className="flex flex-col gap-1">
            {memberships.map((m) => (
              <li key={m.bandId}>
                <form
                  action={async () => {
                    "use server";
                    await setActiveBand(m.bandId);
                  }}
                >
                  <button
                    type="submit"
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-4 py-3 text-left transition hover:bg-raise"
                  >
                    <span>
                      <span className="font-semibold">{m.bandName}</span>
                      {m.role === "band_admin" && (
                        <span className="ml-2 text-xs text-faint">{t("auth.pickBand.admin")}</span>
                      )}
                    </span>
                    <IconRepeat className="size-4 text-faint" />
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
