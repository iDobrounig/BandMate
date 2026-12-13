import Link from "next/link";
import { requireBandAdmin } from "@/lib/auth";
import { NewMemberForm } from "@/components/member-admin";
import { InviteForm } from "@/components/invite-forms";
import { instrumentSuggestions } from "@/lib/instruments";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("members.new.metaTitle") };
}

export default async function NeuesMitgliedPage() {
  await requireBandAdmin();
  const t = await getT();

  return (
    <div className="max-w-2xl">
      <Link href="/mitglieder" className="text-sm text-mute hover:text-ink">
        {t("members.new.back")}
      </Link>
      <h1 className="headline mt-2 text-3xl">{t("members.new.title")}</h1>

      <section className="card mt-6 p-5">
        <h2 className="headline mb-1 text-lg">{t("members.new.directTitle")}</h2>
        <p className="mb-4 text-sm text-mute">
          {t("members.new.directText")}
        </p>
        <NewMemberForm instrumentSuggestions={instrumentSuggestions()} />
      </section>

      <section className="card mt-6 p-5">
        <h2 className="headline mb-1 text-lg">{t("members.new.inviteTitle")}</h2>
        <p className="mb-4 text-sm text-mute">
          {t("members.new.inviteText")}
        </p>
        <InviteForm />
      </section>
    </div>
  );
}
