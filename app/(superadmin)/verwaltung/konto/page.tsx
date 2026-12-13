import { requireSuperAdmin } from "@/lib/auth";
import { getDefaultLocale } from "@/lib/i18n/config";
import { AccountForm, OwnPasswordForm } from "@/components/superadmin-forms";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("superadmin.account.metaTitle") };
}

export default async function VerwaltungKontoPage() {
  const admin = await requireSuperAdmin();
  const t = await getT();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="headline text-3xl">{t("superadmin.account.title")}</h1>
        <p className="mt-1 text-sm text-mute">{t("superadmin.account.intro")}</p>
      </div>

      <section className="card p-5">
        <h2 className="headline mb-4 text-lg">{t("superadmin.account.data")}</h2>
        <AccountForm
          name={admin.name}
          email={admin.email}
          locale={admin.locale}
          defaultLocale={getDefaultLocale()}
        />
      </section>

      <section className="card p-5">
        <h2 className="headline mb-4 text-lg">{t("superadmin.account.passwordTitle")}</h2>
        <OwnPasswordForm />
      </section>
    </div>
  );
}
