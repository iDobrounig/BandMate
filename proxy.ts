import { NextResponse, type NextRequest } from "next/server";
import { buildCsp } from "@/lib/security";

/**
 * Content-Security-Policy mit frischem Nonce pro Seitenaufruf. Next liest den
 * Nonce aus dem CSP-Request-Header und hängt ihn an seine eigenen Skripte.
 * Voraussetzung: Seiten werden dynamisch gerendert (Root-Layout ruft
 * `connection()` auf) — statisch vorgerenderte Seiten hätten keinen Nonce.
 * Guide: node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md
 * Übrige Security-Header (HSTS, nosniff …) stehen in next.config.ts.
 */
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildCsp(nonce, {
    isDev: process.env.NODE_ENV === "development",
    // Hinter nginx kommt die Anfrage per HTTP an, das Original-Schema steht im Header.
    https:
      request.nextUrl.protocol === "https:" ||
      request.headers.get("x-forwarded-proto") === "https",
  });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      // Keine Seiten: API-Routen (eigene Header), statische Assets, Service Worker
      source:
        "/((?!api|_next/static|_next/image|favicon.ico|icon.svg|apple-icon.png|manifest.webmanifest|sw.js).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
