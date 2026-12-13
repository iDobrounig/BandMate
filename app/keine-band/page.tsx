import { redirect } from "next/navigation";
import { requireUser, fetchMemberships } from "@/lib/auth";
import { LogoutForm } from "@/components/logout-form";
import { IconLogout } from "@/components/icons";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("auth.noBand.title") };
}

export default async function KeineBandPage() {
  const t = await getT();
  const user = await requireUser();
  const memberships = await fetchMemberships(user.id);
  // Doch wieder Mitglied (oder Super-Admin) → weiter, nicht hier hängen bleiben.
  if (memberships.length > 0) redirect("/band-waehlen");
  if (user.isSuperAdmin) redirect("/verwaltung");

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-sm text-center">
        <h1 className="headline text-3xl">{t("auth.noBand.heading")}</h1>
        <p className="mt-3 text-sm text-mute">
          {t("auth.noBand.text")}
        </p>
        <div className="mt-6 flex justify-center">
          <LogoutForm
            ariaLabel={t("nav.menu.logout")}
            title={t("nav.menu.logout")}
            className="btn inline-flex items-center gap-2"
          >
            <IconLogout className="size-4" />
            {t("nav.menu.logout")}
          </LogoutForm>
        </div>
      </div>
    </main>
  );
}
