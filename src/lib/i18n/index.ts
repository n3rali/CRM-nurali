import { cookies } from "next/headers";
import { kk } from "./dictionaries/kk";
import { ru } from "./dictionaries/ru";

export type Locale = "kk" | "ru";
export type Dictionary = typeof kk;

const dictionaries: Record<Locale, Dictionary> = { kk, ru };

export function isLocale(value: string | undefined): value is Locale {
  return value === "kk" || value === "ru";
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get("locale")?.value;
  return isLocale(value) ? value : "kk";
}
