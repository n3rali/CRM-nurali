import type { Locale } from "@/lib/i18n";

export function formatDate(value: string | null | undefined, locale: Locale) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "kk-KZ", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export function formatDateTime(value: string | null | undefined, locale: Locale) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "kk-KZ", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function formatMoney(value: number) {
  // Deterministic grouping avoids server/client ICU differences for kk-KZ currency.
  const rounded = Math.round(value);
  const grouped = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  return `${rounded < 0 ? "-" : ""}${grouped}\u00A0₸`;
}

export function toDateTimeLocal(value: string | null | undefined) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 16);
}

export function isOverdue(dueAt: string | null | undefined, completed: boolean) {
  if (completed || !dueAt) return false;
  return new Date(dueAt).getTime() < Date.now();
}
