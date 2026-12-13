import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { safeNextPath } from "@/lib/security";
import { LoginForm } from "@/components/login-form";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("auth.login.title") };
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const t = await getT();
  const user = await currentUser();
  const { next } = await searchParams;
  if (user) redirect(safeNextPath(next));

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="mono-display text-xs uppercase tracking-[0.4em] text-accent">
            ● rec
          </p>
          <h1 className="headline mt-2 text-5xl">BandMate</h1>
          <p className="mt-2 text-sm text-mute">
            {t("auth.tagline")}
          </p>
        </div>
        <div className="card p-6">
          <LoginForm next={next} />
        </div>
        <p className="mt-4 text-center text-xs text-faint">
          <Link href="/passwort-vergessen" className="underline">
            {t("auth.login.forgot")}
          </Link>
        </p>
        <p className="mt-2 text-center text-xs text-faint">
          {t("auth.login.noAccess")}
        </p>
      </div>
    </main>
  );
}
