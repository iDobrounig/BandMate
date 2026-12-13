import Link from "next/link";
import type { ReactNode } from "react";
import type { TodoData } from "@/lib/todo";
import type { ProgramEntry } from "@/lib/queries";
import { formatDate } from "@/lib/format";
import { getT } from "@/lib/i18n/server";
import { rich } from "@/lib/i18n/rich";
import type { T } from "@/lib/i18n/translate";

/** Songliste (Agenda) bzw. verknüpfte Setliste als kurzer Textzusatz. */
function programSongsLabel(entry: ProgramEntry, t: T): string {
  if (entry.agendaSongs.length > 0) {
    const shown = entry.agendaSongs.slice(0, 4).map((s) => s.title);
    return shown.join(", ") + (entry.agendaSongs.length > 4 ? ` +${entry.agendaSongs.length - 4}` : "");
  }
  if (entry.setlist) {
    return t("home.todo.setlistLabel", {
      name: entry.setlist.name,
      songs: t("home.songCount", { count: entry.setlist.songCount }),
    });
  }
  return t("home.todo.nothingPlanned");
}

/** Fetter Link auf `href` für das Tag `<l>`. */
const link = (href: string) => ({
  l: (s: string) => (
    <Link href={href} className="font-semibold hover:text-accent-hi">
      {s}
    </Link>
  ),
});

/**
 * „Was muss ich tun?" — persönliche Aufgabenliste ganz oben auf dem Dashboard.
 * Zeigt zusätzlich (unabhängig vom eigenen Übe-Status) die nächste Probe und
 * den nächsten Gig — deshalb ist der Block fast immer sichtbar; der Aufrufer
 * prüft trotzdem, ob überhaupt Probe/Gig/Todo vorhanden ist, damit er bei
 * einer wirklich leeren Band (keine Termine, keine Vorschläge) ganz wegbleibt.
 */
export async function TodoBlock({
  todo,
  programs,
}: {
  todo: TodoData;
  programs: { probe: ProgramEntry | null; gig: ProgramEntry | null };
}) {
  const t = await getT();
  const when = (date: string, startTime: string | null) =>
    startTime
      ? t("home.todo.onAt", { date: formatDate(date, t.locale), time: startTime })
      : t("home.todo.on", { date: formatDate(date, t.locale) });

  return (
    <section className="card border-accent/30 bg-accent/5 p-5">
      <h2 className="headline mb-3 text-lg text-accent-hi">{t("home.todo.title")}</h2>
      <ul className="space-y-2.5 text-sm">
        {programs.probe && (
          <Item>
            {rich(t("home.todo.nextRehearsal"), link(`/termine/${programs.probe.event.id}`), {
              title: programs.probe.event.title,
              when: when(programs.probe.event.date, programs.probe.event.startTime),
              songs: programSongsLabel(programs.probe, t),
            })}
          </Item>
        )}
        {programs.gig && (
          <Item>
            {rich(t("home.todo.nextGig"), link(`/termine/${programs.gig.event.id}`), {
              title: programs.gig.event.title,
              when: when(programs.gig.event.date, programs.gig.event.startTime),
              songs: programSongsLabel(programs.gig, t),
            })}
          </Item>
        )}
        {todo.offeneTermine.map((termin) => (
          <Item key={`e${termin.id}`}>
            {rich(t("home.todo.openEvent"), link(`/termine/${termin.id}`), {
              title: termin.title,
              when: when(termin.date, termin.startTime),
            })}
          </Item>
        ))}

        {todo.offeneVorschlaege.length > 0 && (
          <Item>
            {todo.offeneVorschlaege.length === 1
              ? rich(
                  t("home.todo.voteOne"),
                  link(`/songs/${todo.offeneVorschlaege[0].id}`),
                  { title: todo.offeneVorschlaege[0].title },
                )
              : rich(
                  t("home.todo.voteMany", { count: todo.offeneVorschlaege.length }),
                  link("/songs?status=suggestion"),
                )}
          </Item>
        )}

        {todo.ungeuebteAgenda.map((a) => (
          <Item key={`a${a.eventId}`}>
            {rich(
              t("home.todo.agenda", { count: a.songs.length }),
              {
                ...link(`/termine/${a.eventId}`),
                songs: () => (
                  <>
                    {a.songs.slice(0, 3).map((s, i) => (
                      <span key={s.id}>
                        {i > 0 ? ", " : ""}
                        <Link href={`/songs/${s.id}`} className="hover:text-accent-hi">
                          {s.title}
                        </Link>
                      </span>
                    ))}
                    {a.songs.length > 3 ? " …" : ""}
                  </>
                ),
              },
              { title: a.eventTitle, when: when(a.date, null) },
            )}
          </Item>
        ))}

        {todo.neueKommentare > 0 && (
          <Item>{t("home.todo.newComments", { count: todo.neueKommentare })}</Item>
        )}
      </ul>
    </section>
  );
}

function Item({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span className="mt-0.5 text-accent">▸</span>
      <span>{children}</span>
    </li>
  );
}
