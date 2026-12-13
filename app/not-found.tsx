import Link from "next/link";
import { getT } from "@/lib/i18n/server";

export default async function NotFound() {
  const t = await getT();
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="card w-full max-w-sm p-6 text-center">
        <p className="mono-display text-xs uppercase tracking-[0.4em] text-accent">404</p>
        <h1 className="headline mt-2 text-3xl">{t("errors.notFound.title")}</h1>
        <p className="mt-3 text-sm text-mute">{t("errors.notFound.text")}</p>
        <div className="mt-6 flex justify-center">
          <Link href="/" className="btn btn-primary">
            {t("errors.notFound.home")}
          </Link>
        </div>
      </div>
    </main>
  );
}
