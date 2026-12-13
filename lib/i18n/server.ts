import { cache } from "react";
import { headers } from "next/headers";
import { currentUser } from "@/lib/auth";
import { pickLocale, resolveLocale, type Locale } from "./config";
import { createT } from "./dictionaries";
import type { T } from "./translate";

/** Sprache dieser Anfrage: gespeicherte Nutzersprache, sonst Accept-Language, sonst Instanz-Standard. */
export const getLocale = cache(async (): Promise<Locale> => {
  const user = await currentUser();
  if (user) return resolveLocale(user.locale);
  return pickLocale((await headers()).get("accept-language"));
});

export async function getT(): Promise<T> {
  return createT(await getLocale());
}
