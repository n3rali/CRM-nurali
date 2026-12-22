"use client";

import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/i18n";

export function LocaleSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const router = useRouter();

  function change(next: Locale) {
    document.cookie = `locale=${next}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }

  return (
    <div
      role="group"
      aria-label={label}
      className="flex items-center gap-0.5 rounded-full border border-border/70 bg-surface-low p-1 text-xs font-semibold"
    >
      <button
        type="button"
        aria-pressed={locale === "kk"}
        onClick={() => change("kk")}
        className={`h-8 cursor-pointer rounded-full px-2.5 transition-colors ${
          locale === "kk"
            ? "bg-surface text-foreground shadow-sm"
            : "text-muted hover:text-foreground"
        }`}
      >
        ҚАЗ
      </button>
      <button
        type="button"
        aria-pressed={locale === "ru"}
        onClick={() => change("ru")}
        className={`h-8 cursor-pointer rounded-full px-2.5 transition-colors ${
          locale === "ru"
            ? "bg-surface text-foreground shadow-sm"
            : "text-muted hover:text-foreground"
        }`}
      >
        РУС
      </button>
    </div>
  );
}
