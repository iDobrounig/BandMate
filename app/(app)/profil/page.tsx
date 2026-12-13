import Link from "next/link";
import { requireBandContext } from "@/lib/auth";
import { fetchSettings } from "@/lib/notifications";
import { isPushConfigured, vapidPublicKey } from "@/lib/push";
import { listSubscriptions } from "@/lib/push-subscriptions";
import { fetchUserContributions, fetchAttendanceStats } from "@/lib/queries";
import { formatFee, formatDate, formatDateTime } from "@/lib/format";
import { ATTENDANCE_STATUS } from "@/lib/constants";
import { ProfileForm, PasswordForm } from "@/components/profile-forms";
import { getDefaultLocale } from "@/lib/i18n/config";
import { PushSettings } from "@/components/push/push-settings";
import { getT } from "@/lib/i18n/server";
import { instrumentSuggestions } from "@/lib/instruments";

export async function generateMetadata() {
  return { title: (await getT())("profile.metaTitle") };
}

export default async function ProfilPage() {
  const t = await getT();
  const { user, bandId, role, instrument } = await requireBandContext();
  const pushAvailable = isPushConfigured();
  const publicKey = vapidPublicKey();
  const [settings, contributions, attendanceStats, devices] = await Promise.all([
    fetchSettings(user.id),
    fetchUserContributions(user.id, bandId),
    fetchAttendanceStats(bandId),
    listSubscriptions(user.id),
  ]);
  const contributionTotal = contributions.reduce((acc, c) => acc + c.amount, 0);
  const ownAttendance = attendanceStats.find((s) => s.userId === user.id);

  return (
    <div>
      <h1 className="headline text-3xl">{t("profile.title")}</h1>
      <p className="mt-1 text-sm text-mute">
        {t(role === "band_admin" ? "profile.signedInAsAdmin" : "profile.signedInAs", {
          email: user.email,
        })}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-6">
          <ProfileForm
            instrumentSuggestions={instrumentSuggestions()}
            user={{
              name: user.name,
              email: user.email,
              digestEnabled: user.digestEnabled,
              locale: user.locale,
            }}
            instrument={instrument}
            settings={settings}
            channel={pushAvailable ? user.notifyChannel : undefined}
            deviceCount={devices.length}
            defaultLocale={getDefaultLocale()}
          />
          {publicKey && (
            <PushSettings
              publicKey={publicKey}
              devices={devices.map((d) => ({
                id: d.id,
                label: d.label,
                endpoint: d.endpoint,
                aktiviert: formatDate(d.createdAt, t.locale),
                zugestellt: d.lastSuccessAt ? formatDateTime(d.lastSuccessAt, t.locale) : null,
              }))}
            />
          )}
          <section className="card p-5">
            <h2 className="headline mb-4 text-lg">{t("auth.password")}</h2>
            <PasswordForm />
          </section>
        </div>

        <div className="min-w-0 space-y-6">
          <section className="card p-5">
            <h2 className="headline mb-3 text-lg">{t("profile.contributions.title")}</h2>
            {contributions.length === 0 ? (
              <p className="text-sm text-faint">{t("profile.contributions.none")}</p>
            ) : (
              <>
                <ul className="space-y-2">
                  {contributions.map((c) => (
                    <li key={c.equipmentId} className="text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          href={`/equipment/${c.equipmentId}`}
                          className="min-w-0 truncate font-medium text-accent-hi hover:underline"
                        >
                          {c.equipmentName}
                        </Link>
                        <span className="mono-display shrink-0">{formatFee(c.amount, t.locale)}</span>
                      </div>
                      {c.note && <p className="text-xs text-faint">{c.note}</p>}
                    </li>
                  ))}
                </ul>
                <div className="mono-display mt-4 border-t border-line-soft pt-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-faint">{t("profile.contributions.sum")}</span>
                    <span>{formatFee(contributionTotal, t.locale)}</span>
                  </div>
                </div>
              </>
            )}
          </section>

          <section className="card p-5">
            <h2 className="headline mb-3 text-lg">{t("profile.about.title")}</h2>
            <div className="mono-display space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-faint">{t("profile.about.memberSince")}</span>
                <span>{formatDate(user.createdAt, t.locale)}</span>
              </div>
              {ownAttendance && (
                <div className="flex items-center justify-between">
                  <span className="text-faint">{t("profile.about.attendance")}</span>
                  <span>
                    {ownAttendance.percentage == null ? "–" : `${ownAttendance.percentage}%`}
                    {ownAttendance.yes + ownAttendance.no + ownAttendance.maybe > 0 && (
                      <span className="ml-1 text-faint">
                        ({ownAttendance.yes}
                        {ATTENDANCE_STATUS.yes.symbol} {ownAttendance.no}
                        {ATTENDANCE_STATUS.no.symbol} {ownAttendance.maybe}
                        {ATTENDANCE_STATUS.maybe.symbol})
                      </span>
                    )}
                  </span>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
