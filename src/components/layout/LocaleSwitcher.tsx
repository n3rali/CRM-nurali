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
      className="flex items-center gap-0.5 rounded-full border border-border bg-surface p-1 text-[11px] font-bold shadow-[0_8px_20px_-18px_rgba(21,31,24,0.5)]"
    >
      <button
        type="button"
        aria-pressed={locale === "kk"}
        onClick={() => change("kk")}
        className={`h-7 cursor-pointer rounded-full px-2.5 tracking-[0.04em] transition-colors ${
          locale === "kk" ? "bg-primary text-primary-on" : "text-muted hover:text-foreground"
        }`}
      >
        ҚАЗ
      </button>
      <button
        type="button"
        aria-pressed={locale === "ru"}
        onClick={() => change("ru")}
        className={`h-7 cursor-pointer rounded-full px-2.5 tracking-[0.04em] transition-colors ${
          locale === "ru" ? "bg-primary text-primary-on" : "text-muted hover:text-foreground"
        }`}
      >
        РУС
      </button>
    </div>
  );
}
