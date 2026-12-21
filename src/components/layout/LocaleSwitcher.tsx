"use client";

import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/i18n";

export function LocaleSwitcher({ locale }: { locale: Locale }) {
  const router = useRouter();

  function change(next: Locale) {
    document.cookie = `locale=${next}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }

  return (
    <div className="flex items-center gap-1 rounded-lg border border-border p-1 text-xs font-medium">
      <button
        type="button"
        onClick={() => change("kk")}
        className={`rounded-md px-2 py-1 ${
          locale === "kk"
            ? "bg-primary text-primary-foreground"
            : "text-muted hover:bg-background"
        }`}
      >
        ҚАЗ
      </button>
      <button
        type="button"
        onClick={() => change("ru")}
        className={`rounded-md px-2 py-1 ${
          locale === "ru"
            ? "bg-primary text-primary-foreground"
            : "text-muted hover:bg-background"
        }`}
      >
        РУС
      </button>
    </div>
  );
}
