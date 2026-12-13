import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { RequestResetForm } from "@/components/reset-forms";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("auth.reset.requestTitle") };
}

export default async function PasswortVergessenPage() {
  const t = await getT();
  const user = await currentUser();
  if (user) redirect("/");

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="mono-display text-xs uppercase tracking-[0.4em] text-accent">
            ● rec
          </p>
          <h1 className="headline mt-2 text-5xl">BandMate</h1>
          <p className="mt-2 text-sm text-mute">
            {t("auth.reset.requestIntro")}
          </p>
        </div>
        <div className="card p-6">
          <RequestResetForm />
        </div>
        <p className="mt-4 text-center text-xs text-faint">
          <a href="/login" className="underline">
            {t("auth.reset.backToLogin")}
          </a>
        </p>
      </div>
    </main>
  );
}
