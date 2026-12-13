// Auszeichnungen mitten im Satz: `<b>…</b>` im Wörterbuchtext → Callback je Tag.
// Rein und clienttauglich (kein Wörterbuch-Import). Gibt nie HTML aus, sondern React-Knoten.
import { cloneElement, isValidElement, type ReactNode } from "react";
import type { Params } from "./translate";

const TAG = /<(\w+)>([\s\S]*?)<\/\1>/g;

/**
 * Zerlegt `text` an Tags (`<b>…</b>`) und ruft je bekanntem Tag den Callback mit dem Inhalt auf.
 * Unbekannte Tags bleiben als Text stehen. Platzhalter (`{band}`) werden erst NACH dem Zerlegen
 * ersetzt — so wird ein Wert wie „<b>x</b>" nie als Tag gedeutet. Daher den Rohtext übergeben:
 * `rich(t("key"), { b: … }, { band })` (ohne Parameter lässt `t` Platzhalter unberührt).
 * Verschachtelte Tags werden nicht unterstützt.
 */
export function rich(
  text: string,
  tags: Record<string, (chunk: string) => ReactNode>,
  params?: Params,
): ReactNode[] {
  const fill = (s: string) =>
    params
      ? s.replace(/\{(\w+)\}/g, (m, name: string) =>
          Object.hasOwn(params, name) ? String(params[name]) : m,
        )
      : s;

  const out: ReactNode[] = [];
  let last = 0;
  const push = (node: ReactNode) => {
    // Elemente brauchen in einem Array einen Schlüssel.
    out.push(isValidElement(node) && node.key == null ? cloneElement(node, { key: out.length }) : node);
  };
  for (const m of text.matchAll(TAG)) {
    const [whole, name, inner] = m;
    const render = Object.hasOwn(tags, name) ? tags[name] : undefined;
    if (!render) continue; // unbekannt: bleibt im Text
    if (m.index > last) push(fill(text.slice(last, m.index)));
    push(render(fill(inner)));
    last = m.index + whole.length;
  }
  if (last < text.length) push(fill(text.slice(last)));
  return out;
}
