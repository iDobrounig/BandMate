import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { fetchValidInvite } from "@/lib/invites";
import { JoinBandButton, NewAccountForm } from "@/components/invite-forms";
import { LogoutForm } from "@/components/logout-form";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("auth.invite.title") };
}

export default async function EinladungPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const t = await getT();
  const { token } = await params;
  const valid = await fetchValidInvite(token);
  const user = await currentUser();

  // Bandname fett: Satz am Platzhalter teilen.
  const invitedTo = t("auth.invite.invitedTo", { band: "\u0000" }).split("\u0000");

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="mono-display text-xs uppercase tracking-[0.4em] text-accent">● rec</p>
          <h1 className="headline mt-2 text-3xl">{t("auth.invite.title")}</h1>
        </div>

        {!valid ? (
          <div className="card p-6 text-center text-mute">
            <p>{t("auth.invite.invalid")}</p>
            <p className="mt-3 text-sm">
              <Link href="/login" className="text-accent-hi underline">
                {t("auth.toLogin")}
              </Link>
            </p>
          </div>
        ) : (
          <div className="card p-6">
            <p className="mb-5 text-center text-sm text-mute">
              {invitedTo[0]}
              <span className="font-semibold text-ink">{valid.bandName}</span>
              {invitedTo[1]}
            </p>

            {user && user.isSuperAdmin ? (
              <p className="text-center text-sm text-mute">
                {t("auth.invite.superAdmin")}
              </p>
            ) : user && user.email.toLowerCase() !== valid.invite.email ? (
              // Die Einladung gilt nur für die eingeladene Adresse.
              <div className="space-y-3 text-center">
                <p className="text-sm text-mute">
                  {t("auth.invite.wrongAccount", {
                    invited: valid.invite.email,
                    email: user.email,
                  })}
                </p>
                <LogoutForm className="btn w-full">{t("nav.menu.logout")}</LogoutForm>
              </div>
            ) : user ? (
              // Eingeloggt → ein Klick tritt bei.
              <JoinBandButton token={token} />
            ) : valid.emailKnown ? (
              // Konto existiert, aber nicht angemeldet → erst anmelden.
              <div className="space-y-3 text-center">
                <p className="text-sm text-mute">
                  {t("auth.invite.knownAccount", { email: valid.invite.email })}
                </p>
                <Link
                  href={`/login?next=${encodeURIComponent(`/einladung/${token}`)}`}
                  className="btn btn-primary w-full"
                >
                  {t("auth.invite.login")}
                </Link>
              </div>
            ) : (
              // Neuer Nutzer → Konto anlegen.
              <NewAccountForm token={token} email={valid.invite.email} />
            )}
          </div>
        )}
      </div>
    </main>
  );
}
