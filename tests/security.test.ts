import { describe, it, expect } from "vitest";
import {
  safeNextPath,
  hashToken,
  isHttpUrl,
  oneOf,
  asId,
  buildCsp,
  fileSecurityHeaders,
} from "@/lib/security";

describe("safeNextPath", () => {
  it("lässt interne Pfade durch", () => {
    expect(safeNextPath("/songs/3?tab=noten")).toBe("/songs/3?tab=noten");
    expect(safeNextPath("/")).toBe("/");
  });
  it("blockt externe und protokoll-relative Ziele", () => {
    for (const bad of [
      "https://evil.com",
      "//evil.com",
      "/\\evil.com",
      "/\\/evil.com",
      "/\t/evil.com",
      "/\n/evil.com",
      "javascript:alert(1)",
      "",
      undefined,
      42,
    ]) {
      expect(safeNextPath(bad)).toBe("/");
    }
  });
});

describe("hashToken", () => {
  it("ist deterministisch und verrät den Token nicht", () => {
    const h = hashToken("abc");
    expect(h).toBe(hashToken("abc"));
    expect(h).not.toContain("abc");
    expect(h).toHaveLength(64);
  });
});

describe("isHttpUrl", () => {
  it("erlaubt nur http(s)", () => {
    expect(isHttpUrl("https://youtube.com/watch?v=x")).toBe(true);
    expect(isHttpUrl("http://example.org")).toBe(true);
    expect(isHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isHttpUrl("data:text/html,<script>")).toBe(false);
    expect(isHttpUrl("kein link")).toBe(false);
  });
});

describe("oneOf / asId", () => {
  it("prüft Enum-Werte zur Laufzeit", () => {
    expect(oneOf("member", ["member", "band_admin"] as const)).toBe(true);
    expect(oneOf("root", ["member", "band_admin"] as const)).toBe(false);
    expect(oneOf(1000, [1, -1, 0] as const)).toBe(false);
  });
  it("akzeptiert nur positive Ganzzahlen als ID", () => {
    expect(asId(5)).toBe(5);
    expect(asId("5")).toBeNull();
    expect(asId(0)).toBeNull();
    expect(asId(1.5)).toBeNull();
  });
});

describe("buildCsp", () => {
  it("setzt Nonce, verbietet fremde Skripte und Einbettung durch Dritte", () => {
    const csp = buildCsp("NONCE", { isDev: false, https: true });
    expect(csp).toContain("script-src 'self' 'nonce-NONCE' 'strict-dynamic'");
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).toContain("frame-ancestors 'self'");
    expect(csp).toContain("upgrade-insecure-requests");
    expect(csp).toContain("https://www.youtube-nocookie.com");
  });
  it("erlaubt eval nur im Dev-Modus", () => {
    expect(buildCsp("n", { isDev: true, https: false })).toContain("'unsafe-eval'");
  });
  it("erzwingt HTTPS-Upgrade nur bei HTTPS-Anfragen", () => {
    expect(buildCsp("n", { isDev: false, https: false })).not.toContain(
      "upgrade-insecure-requests"
    );
  });
});

describe("fileSecurityHeaders", () => {
  it("sandboxt Bilder/Audio, aber nicht PDFs", () => {
    expect(fileSecurityHeaders("image/png")["Content-Security-Policy"]).toContain("sandbox");
    expect(fileSecurityHeaders("application/pdf")["Content-Security-Policy"]).not.toContain(
      "sandbox"
    );
    expect(fileSecurityHeaders("audio/mpeg")["X-Content-Type-Options"]).toBe("nosniff");
  });
});
