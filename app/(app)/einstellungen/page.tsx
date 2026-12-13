import { requireBandAdmin } from "@/lib/auth";
import { SmtpTestForm } from "@/components/smtp-test";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("settings.metaTitle") };
}

export default async function EinstellungenPage() {
  const { user } = await requireBandAdmin();
  const t = await getT();

  return (
    <div className="max-w-2xl">
      <h1 className="headline text-3xl">{t("settings.title")}</h1>
      <p className="mt-1 text-sm text-mute">{t("settings.intro")}</p>

      <section className="card mt-8 p-5">
        <h2 className="headline mb-4 text-lg">{t("settings.smtp.title")}</h2>
        <SmtpTestForm adminEmail={user.email} />
      </section>
    </div>
  );
}
