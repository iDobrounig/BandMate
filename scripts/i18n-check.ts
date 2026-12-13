/**
 * Findet fest verdrahtete deutsche UI-Texte (Strings, JSX-Text) im Code.
 *
 *   npm run i18n:check                  # app components lib/actions
 *   npm run i18n:check -- app/termine   # nur bestimmte Pfade
 *
 * Ignoriert lib/i18n/**, Kommentare und Zeilen mit console.*. Exit 1 bei Treffern.
 */
import fs from "node:fs";
import path from "node:path";

const GERMAN_CHARS = /[äöüÄÖÜß]/;
const GERMAN_WORDS =
  /(?<![\p{L}\p{N}_-])(Bitte|Speichern|Abbrechen|Löschen|Keine|Noch|nicht|und|oder|Termin|Mitglied|Datei|Nicht|Seite|gefunden)(?![\p{L}\p{N}_-])/iu;

export type Literal = { line: number; text: string };

/** Entfernt Kommentare (Zeilenumbrüche bleiben erhalten); Strings werden respektiert. */
function stripComments(src: string): string {
  let out = "";
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (c === "/" && n === "/") {
      while (i < src.length && src[i] !== "\n") i++;
    } else if (c === "/" && n === "*") {
      const end = src.indexOf("*/", i + 2);
      const stop = end === -1 ? src.length : end + 2;
      out += src.slice(i, stop).replace(/[^\n]/g, " ");
      i = stop;
    } else if (c === '"' || c === "'" || c === "`") {
      // String bis zum schließenden Zeichen (' und " nur innerhalb der Zeile,
      // sonst ist es ein Apostroph im JSX-Text).
      let j = i + 1;
      while (j < src.length && src[j] !== c && (c === "`" || src[j] !== "\n")) {
        if (src[j] === "\\") j++;
        j++;
      }
      if (src[j] === c) {
        out += src.slice(i, j + 1);
        i = j + 1;
      } else {
        out += c;
        i++;
      }
    } else {
      out += c;
      i++;
    }
  }
  return out;
}

function isGerman(text: string): boolean {
  // Platzhalter-Ausdrücke (`${termin.id}`) sind Code, kein Text — Variablennamen nicht prüfen.
  const prose = text.replace(/\$\{[^}]*\}/g, " ");
  return GERMAN_CHARS.test(prose) || GERMAN_WORDS.test(prose);
}

export function findGermanLiterals(source: string): Literal[] {
  const cleaned = stripComments(source)
    .split("\n")
    .map((l) => (/\bconsole\./.test(l) || /^\s*(import|export)\b.*\bfrom\b/.test(l) ? "" : l))
    .join("\n");
  const lineOf = (index: number) => cleaned.slice(0, index).split("\n").length;
  const hits: Literal[] = [];
  const seen = new Set<string>();
  const add = (index: number, text: string) => {
    const key = `${index}`;
    if (seen.has(key) || !isGerman(text)) return;
    seen.add(key);
    hits.push({ line: lineOf(index), text: text.trim().replace(/\s+/g, " ") });
  };

  // String-Literale
  for (const m of cleaned.matchAll(/"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)) {
    add(m.index!, m[1] ?? m[2] ?? m[3] ?? "");
  }
  // JSX-Text zwischen Tags
  for (const m of cleaned.matchAll(/>([^<>{}]*[^\s<>{}][^<>{}]*)</g)) {
    add(m.index! + 1, m[1]);
  }
  return hits.sort((a, b) => a.line - b.line);
}

const EXTENSIONS = new Set([".ts", ".tsx"]);

function collect(target: string, files: string[]) {
  if (!fs.existsSync(target)) return;
  const stat = fs.statSync(target);
  if (stat.isDirectory()) {
    for (const entry of fs.readdirSync(target)) {
      if (entry === "node_modules" || entry.startsWith(".")) continue;
      collect(path.join(target, entry), files);
    }
  } else if (EXTENSIONS.has(path.extname(target))) {
    files.push(target);
  }
}

function main(args: string[]) {
  const targets = args.length ? args : ["app", "components", "lib/actions"];
  const files: string[] = [];
  for (const t of targets) collect(t, files);
  let total = 0;
  for (const file of files.sort()) {
    const rel = path.relative(process.cwd(), file).split(path.sep).join("/");
    if (rel.startsWith("lib/i18n/")) continue;
    for (const hit of findGermanLiterals(fs.readFileSync(file, "utf8"))) {
      console.log(`${rel}:${hit.line}: ${hit.text}`);
      total++;
    }
  }
  console.log(total ? `\n${total} deutsche Literale gefunden.` : "Keine deutschen Literale gefunden.");
  process.exit(total ? 1 : 0);
}

if (process.argv[1] && path.basename(process.argv[1]).startsWith("i18n-check")) {
  main(process.argv.slice(2));
}
