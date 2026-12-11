// Liefert die Build-Kennung des laufenden Servers — Grundlage für den
// Update-Banner. Bewusst dynamisch und ungecacht, damit ein neuer Deploy
// sofort sichtbar wird.
export const dynamic = "force-dynamic";

import { currentUser } from "@/lib/auth";

export async function GET() {
  // Nur für Angemeldete: Version/Commit verraten sonst Außenstehenden, welche
  // (ggf. verwundbare) Version läuft. Der Update-Banner läuft nur in der App.
  if (!(await currentUser())) {
    return new Response(null, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  return Response.json(
    {
      build: process.env.NEXT_PUBLIC_APP_BUILD ?? "",
      version: process.env.NEXT_PUBLIC_APP_VERSION ?? "",
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
