import crypto from "node:crypto";

/**
 * Reine Sicherheits-Helfer (ohne DB, ohne Next-APIs) — testbar in
 * tests/security.test.ts. Audit: docs/audit-2026-12.md.
 */

/**
 * Nur interne Pfade als Rücksprungziel nach dem Login. Abgelehnt werden
 * protokoll-relative Ziele (`//evil.com`) und Backslash-Varianten (`/\evil.com`),
 * die Browser zu `//evil.com` normalisieren — sonst Open Redirect.
 */
export function safeNextPath(next: unknown): string {
  if (typeof next !== "string" || next.length > 2000) return "/";
  if (!next.startsWith("/") || next.startsWith("//")) return "/";
  // Backslash und Steuerzeichen (Tab/Zeilenumbruch werden von Browsern entfernt)
  if (/[\\\x00-\x1f\x7f]/.test(next)) return "/";
  return next;
}

/**
 * Tokens aus E-Mail-Links (Passwort-Reset) landen nur als SHA-256 in der DB.
 * Ein DB-Leak (Backup, Kopie) reicht dann nicht, um fremde Passwörter
 * zurückzusetzen. Kein Salt nötig: Der Token ist selbst zufällig (122 Bit).
 */
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/** Nur http(s)-Links speichern — kein `javascript:`, `data:` o.ä. */
export function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

/** Laufzeit-Prüfung für Enum-Argumente von Server Actions (TS-Typen gelten nicht für POSTs). */
export function oneOf<T extends string | number>(
  value: unknown,
  allowed: readonly T[]
): value is T {
  return allowed.includes(value as T);
}

/** Positive Ganzzahl-ID aus einem Action-Argument, sonst null. */
export function asId(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : null;
}

/** Externe Quellen, die als iframe eingebettet werden (components/embeds.tsx). */
export const EMBED_ORIGINS = ["https://www.youtube-nocookie.com", "https://open.spotify.com"];

/**
 * Content-Security-Policy für die App-Seiten. Skripte nur mit Nonce (Next
 * hängt ihn automatisch an seine Skripte, siehe proxy.ts); `strict-dynamic`
 * erlaubt die davon nachgeladenen Chunks. Inline-Styles bleiben erlaubt
 * (React-`style`-Props, next/font) — Style-Injection ist ohne Skript harmlos.
 */
export function buildCsp(nonce: string, opts: { isDev: boolean; https: boolean }): string {
  const { isDev, https } = opts;
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "media-src 'self' blob:",
    "font-src 'self'",
    "connect-src 'self'",
    `frame-src 'self' ${EMBED_ORIGINS.join(" ")}`,
    // Noten-PDFs werden per <object> aus /api/files eingebettet
    "object-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ];
  // Nur bei HTTPS: über reines HTTP (lokal, LAN) würde der Browser sonst alle
  // Assets auf https umbiegen und nichts mehr laden.
  if (https) directives.push("upgrade-insecure-requests");
  return directives.join("; ");
}

/**
 * Header für ausgelieferte Uploads (/api/files, /api/equipment-files). Der
 * Content-Type stammt aus der Upload-Whitelist; zusätzlich: nie sniffen, und
 * Bilder/Audio laufen in einer Sandbox ohne Skripte. PDFs bekommen nur den
 * Einbettungsschutz: Chrome wendet die CSP der PDF-Antwort auf seine interne
 * Viewer-Seite an — `sandbox` oder `default-src 'none'` würden die Anzeige
 * blockieren.
 */
export function fileSecurityHeaders(mime: string): Record<string, string> {
  const csp =
    mime === "application/pdf"
      ? "frame-ancestors 'self'"
      : "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'self'; sandbox";
  return {
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": csp,
    "Cross-Origin-Resource-Policy": "same-origin",
  };
}
