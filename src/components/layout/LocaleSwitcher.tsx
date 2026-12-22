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
      className="glass-input flex items-center gap-0.5 rounded-full p-1 text-xs font-semibold"
    >
      <button
        type="button"
        aria-pressed={locale === "kk"}
        onClick={() => change("kk")}
        className={`h-8 cursor-pointer rounded-full px-2.5 transition-all ${
          locale === "kk"
            ? "bg-white/90 text-foreground shadow-[0_2px_8px_rgba(9,54,60,0.1),inset_0_1px_0_#fff]"
            : "text-muted hover:text-foreground"
        }`}
      >
        ҚАЗ
      </button>
      <button
        type="button"
        aria-pressed={locale === "ru"}
        onClick={() => change("ru")}
        className={`h-8 cursor-pointer rounded-full px-2.5 transition-all ${
          locale === "ru"
            ? "bg-white/90 text-foreground shadow-[0_2px_8px_rgba(9,54,60,0.1),inset_0_1px_0_#fff]"
            : "text-muted hover:text-foreground"
        }`}
      >
        РУС
      </button>
    </div>
  );
}
