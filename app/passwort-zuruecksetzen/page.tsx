import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { ResetPasswordForm } from "@/components/reset-forms";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("auth.reset.title") };
}

export default async function PasswortZuruecksetzenPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const t = await getT();
  const user = await currentUser();
  if (user) redirect("/");
  const { token } = await searchParams;

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="mono-display text-xs uppercase tracking-[0.4em] text-accent">
            ● rec
          </p>
          <h1 className="headline mt-2 text-5xl">BandMate</h1>
          <p className="mt-2 text-sm text-mute">
            {t("auth.reset.intro")}
          </p>
        </div>
        <div className="card p-6">
          <ResetPasswordForm token={token} />
        </div>
      </div>
    </main>
  );
}
