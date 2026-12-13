"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n/client";

export default function ErrorPage({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const t = useT();
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="card w-full max-w-sm p-6 text-center">
        <h1 className="headline text-3xl">{t("errors.error.title")}</h1>
        <p className="mt-3 text-sm text-mute">{t("errors.error.text")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button type="button" className="btn btn-primary" onClick={() => retry()}>
            {t("errors.error.retry")}
          </button>
          <Link href="/" className="btn">
            {t("errors.error.home")}
          </Link>
        </div>
      </div>
    </main>
  );
}
