import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("help.title") };
}

function HilfeSection({
  id,
  title,
  intro,
  bullets,
  images,
}: {
  id: string;
  title: string;
  intro: string;
  bullets: string[];
  images?: { src: string; alt: string }[];
}) {
  return (
    <section id={id} className="card scroll-mt-20 p-5 sm:p-6">
      <h2 className="headline text-xl">{title}</h2>
      <p className="mt-1 text-sm text-mute">{intro}</p>

      <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-ink">
        {bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>

      <div className="mt-5 space-y-4">
        {(images ?? []).map((img) => (
          <img
            key={img.src}
            src={img.src}
            alt={img.alt}
            loading="lazy"
            className="w-full rounded-lg border border-line-soft"
          />
        ))}
      </div>
    </section>
  );
}

export default async function HilfePage() {
  const t = await getT();
  return (
    <div className="max-w-3xl">
      <h1 className="headline text-3xl">{t("help.title")}</h1>
      <p className="mt-1 text-sm text-mute">{t("help.subtitle")}</p>

      <nav className="mt-6 flex flex-wrap gap-2 text-sm">
        <a href="#songs" className="btn btn-sm">
          {t("help.songs.title")}
        </a>
        <a href="#setlisten" className="btn btn-sm">
          {t("help.setlisten.title")}
        </a>
        <a href="#termine" className="btn btn-sm">
          {t("help.termine.title")}
        </a>
        <a href="#profil" className="btn btn-sm">
          {t("help.profil.title")}
        </a>
        <a href="#papierkorb" className="btn btn-sm">
          {t("help.papierkorb.title")}
        </a>
      </nav>

      <div className="mt-8 space-y-8">
        <HilfeSection
          id="songs"
          title={t("help.songs.title")}
          intro={t("help.songs.intro")}
          bullets={[
            t("help.songs.b1"),
            t("help.songs.b2"),
            t("help.songs.b3"),
            t("help.songs.b4"),
            t("help.songs.b5"),
            t("help.songs.b6"),
            t("help.songs.b7"),
            t("help.songs.b8"),
          ]}
          images={[
            { src: "/hilfe/songs-liste.png", alt: t("help.songs.img1") },
            { src: "/hilfe/song-detail.png", alt: t("help.songs.img2") },
            { src: "/hilfe/song-voting.png", alt: t("help.songs.img3") },
          ]}
        />

        <HilfeSection
          id="setlisten"
          title={t("help.setlisten.title")}
          intro={t("help.setlisten.intro")}
          bullets={[
            t("help.setlisten.b1"),
            t("help.setlisten.b2"),
            t("help.setlisten.b3"),
            t("help.setlisten.b4"),
            t("help.setlisten.b5"),
          ]}
          images={[
            { src: "/hilfe/setlisten-liste.png", alt: t("help.setlisten.img1") },
            { src: "/hilfe/setlisten-detail.png", alt: t("help.setlisten.img2") },
          ]}
        />

        <HilfeSection
          id="termine"
          title={t("help.termine.title")}
          intro={t("help.termine.intro")}
          bullets={[
            t("help.termine.b1"),
            t("help.termine.b2"),
            t("help.termine.b3"),
            t("help.termine.b4"),
            t("help.termine.b5"),
          ]}
          images={[
            { src: "/hilfe/termine-liste.png", alt: t("help.termine.img1") },
            { src: "/hilfe/termin-detail.png", alt: t("help.termine.img2") },
            { src: "/hilfe/termine-abo.png", alt: t("help.termine.img3") },
          ]}
        />

        <HilfeSection
          id="profil"
          title={t("help.profil.title")}
          intro={t("help.profil.intro")}
          bullets={[
            t("help.profil.b1"),
            t("help.profil.b2"),
            t("help.profil.b3"),
            t("help.profil.b4"),
            t("help.profil.b5"),
            t("help.profil.b6"),
            t("help.profil.b7"),
            t("help.profil.b8"),
            t("help.profil.b9"),
          ]}
          images={[
            { src: "/hilfe/profil.png", alt: t("help.profil.img1") },
          ]}
        />

        <HilfeSection
          id="papierkorb"
          title={t("help.papierkorb.title")}
          intro={t("help.papierkorb.intro")}
          bullets={[
            t("help.papierkorb.b1"),
            t("help.papierkorb.b2"),
            t("help.papierkorb.b3"),
            t("help.papierkorb.b4"),
            t("help.papierkorb.b5"),
            t("help.papierkorb.b6"),
          ]}
        />
      </div>
    </div>
  );
}
