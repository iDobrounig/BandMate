import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

// R8: Client-erreichbare Module dürfen lib/i18n/dictionaries (direkt oder
// transitiv) nicht importieren, sonst landen beide Sprachen im Client-Bundle.
const ROOT = resolve(__dirname, "..");
const TARGET = join(ROOT, "lib/i18n/dictionaries.ts");
const DIRS = ["app", "components", "lib"];

function walk(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(e)) out.push(p);
  }
  return out;
}

function resolveImport(from: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = join(ROOT, spec.slice(2));
  else if (spec.startsWith(".")) base = resolve(dirname(from), spec);
  else return null;
  for (const c of [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")]) {
    if (existsSync(c) && statSync(c).isFile()) return c;
  }
  return null;
}

function importsOf(file: string): string[] {
  const src = readFileSync(file, "utf8");
  // "use server"-Module werden im Client durch Referenz-Stubs ersetzt.
  if (/^\s*["']use server["']/.test(src)) return [];
  const res: string[] = [];
  const re = /(?:^|\n)\s*(?:import|export)\s+(?!type\b)[^;'"]*?from\s+["']([^"']+)["']|(?:^|\n)\s*import\s+["']([^"']+)["']/g;
  for (let m; (m = re.exec(src)); ) {
    const r = resolveImport(file, m[1] ?? m[2]);
    if (r) res.push(r);
  }
  return res;
}

describe("Client-Bundle enthält keine Wörterbücher", () => {
  it("kein 'use client'-Modul erreicht lib/i18n/dictionaries", () => {
    const files = DIRS.flatMap((d) => walk(join(ROOT, d)));
    const clients = files.filter((f) => /^\s*["']use client["']/.test(readFileSync(f, "utf8")));
    expect(clients.length).toBeGreaterThan(0);
    const offenders: string[] = [];
    for (const c of clients) {
      const seen = new Set<string>();
      const stack: [string, string[]][] = [[c, [c]]];
      while (stack.length) {
        const [f, path] = stack.pop()!;
        if (seen.has(f)) continue;
        seen.add(f);
        if (f === TARGET) {
          offenders.push(path.map((p) => p.replace(ROOT + "/", "")).join(" -> "));
          break;
        }
        for (const i of importsOf(f)) stack.push([i, [...path, i]]);
      }
    }
    expect(offenders).toEqual([]);
  });
});
