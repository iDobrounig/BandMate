import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { requireSuperAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { users, bands, bandMembers } from "@/lib/db/schema";
import { ToggleUserButton, CreateUserGlobalForm } from "@/components/superadmin-forms";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("superadmin.users.metaTitle") };
}

export default async function VerwaltungNutzerPage() {
  const admin = await requireSuperAdmin();
  const t = await getT();

  const [alleUsers, mitgliedschaften, alleBands] = await Promise.all([
    db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        active: users.active,
        isSuperAdmin: users.isSuperAdmin,
      })
      .from(users)
      .orderBy(asc(users.name)),
    db
      .select({
        userId: bandMembers.userId,
        bandName: bands.name,
        role: bandMembers.role,
        active: bandMembers.active,
      })
      .from(bandMembers)
      .innerJoin(bands, eq(bandMembers.bandId, bands.id)),
    db.select({ id: bands.id, name: bands.name }).from(bands).where(eq(bands.active, true)).orderBy(asc(bands.name)),
  ]);

  const byUser = new Map<number, { bandName: string; role: string; active: boolean }[]>();
  for (const m of mitgliedschaften) {
    const list = byUser.get(m.userId) ?? [];
    list.push({ bandName: m.bandName, role: m.role, active: m.active });
    byUser.set(m.userId, list);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="headline text-3xl">{t("superadmin.users.title")}</h1>
        <p className="mt-1 text-sm text-mute">
          {t("superadmin.users.intro")}
        </p>
      </div>

      <section className="card max-w-2xl p-5">
        <h2 className="headline mb-4 text-lg">{t("superadmin.users.newTitle")}</h2>
        <CreateUserGlobalForm bands={alleBands} />
      </section>

      <section className="space-y-3">
        {alleUsers.map((u) => {
          const memberships = byUser.get(u.id) ?? [];
          return (
            <div key={u.id} className={`card flex flex-wrap items-center gap-3 p-4 ${u.active ? "" : "opacity-50"}`}>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  <Link href={`/verwaltung/nutzer/${u.id}`} className="hover:text-accent-hi hover:underline">
                    {u.name}
                  </Link>
                  {u.isSuperAdmin && (
                    <span className="badge ml-2 border-accent/40 bg-accent/10 text-accent-hi">{t("superadmin.superAdmin")}</span>
                  )}
                  {!u.active && <span className="badge ml-2 border-line text-faint">{t("superadmin.blocked")}</span>}
                </p>
                <p className="truncate text-sm text-mute">{u.email}</p>
                <p className="mt-1 text-xs text-faint">
                  {memberships.length === 0
                    ? u.isSuperAdmin
                      ? t("superadmin.users.noBandAdmin")
                      : t("superadmin.users.noBand")
                    : memberships
                        .map(
                          (m) =>
                            `${m.bandName}${m.role === "band_admin" ? t("superadmin.users.adminSuffix") : ""}${m.active ? "" : t("superadmin.users.leftSuffix")}`
                        )
                        .join(" · ")}
                </p>
              </div>
              <ToggleUserButton userId={u.id} active={u.active} isSelf={u.id === admin.id} />
            </div>
          );
        })}
      </section>
    </div>
  );
}
