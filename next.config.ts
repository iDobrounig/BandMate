import type { NextConfig } from "next";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

/**
 * Build-Kennung für den Update-Banner: ändert sich bei jedem Deploy. Git-Short-SHA,
 * Fallback auf einen Build-Zeitstempel (falls .git mal fehlt). Wird über `env` in
 * Client UND Server-Route eingebacken — ein alter Client erkennt so einen neuen Server.
 */
function buildId(): string {
  try {
    return execSync("git rev-parse --short HEAD", {
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
  } catch {
    return `t${Date.now()}`;
  }
}

const appVersion = JSON.parse(
  readFileSync(new URL("./package.json", import.meta.url), "utf8")
).version as string;

/**
 * Security-Header für alle Antworten (Audit 12/2026). Die CSP mit Nonce setzt
 * proxy.ts pro Seitenaufruf; Uploads bekommen in der Datei-Route zusätzlich
 * eine Sandbox-CSP (lib/security.ts → fileSecurityHeaders).
 */
const securityHeaders = [
  // Nur HTTPS, auch für künftige Besuche (2 Jahre). Wirkt nur über HTTPS.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Fremde Seiten dürfen BandMate nicht einbetten (Clickjacking); eigene
  // Einbettung (Noten-PDF per <object>) bleibt erlaubt.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // YouTube-Embeds brauchen den Origin als Referrer; Pfade mit Tokens
  // (/einladung/…, ?token=…) verlassen die Seite so nie.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Mikrofon nur für die eigene Seite (Aufnahme), alles andere aus.
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(self), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  // Kein „X-Powered-By: Next.js" — verrät unnötig den Stack.
  poweredByHeader: false,
  serverExternalPackages: ["better-sqlite3"],
  experimental: {
    serverActions: {
      // Audio-Uploads bis 50 MB + Formular-Overhead
      bodySizeLimit: "60mb",
    },
  },
  // Service Worker für Web Push (public/sw.js): nie cachen, damit eine neue
  // Version sofort greift; eng begrenzte CSP. Siehe Next.js-Guide „PWAs".
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  env: {
    NEXT_PUBLIC_APP_BUILD: buildId(),
    NEXT_PUBLIC_APP_VERSION: appVersion,
  },
};

export default nextConfig;
