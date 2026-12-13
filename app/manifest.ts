import type { MetadataRoute } from "next";
import { getDefaultLocale } from "@/lib/i18n/config";
import { createT } from "@/lib/i18n/dictionaries";

// Zur Laufzeit rendern, damit DEFAULT_LOCALE (nicht Build-Umgebung) gilt.
export const dynamic = "force-dynamic";

export default function manifest(): MetadataRoute.Manifest {
  // Kein Request-Kontext: Instanz-Standardsprache.
  const t = createT(getDefaultLocale());
  return {
    name: "BandMate",
    short_name: "BandMate",
    description: t("nav.meta.manifestDescription"),
    start_url: "/",
    display: "standalone",
    background_color: "#16130f",
    theme_color: "#16130f",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
