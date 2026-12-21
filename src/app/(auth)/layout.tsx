import type { ReactNode } from "react";
import { LocaleSwitcher } from "@/components/layout/LocaleSwitcher";
import { getDictionary, getLocale } from "@/lib/i18n";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  const t = getDictionary(locale);

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background p-4">
      <div className="absolute right-4 top-4">
        <LocaleSwitcher locale={locale} />
      </div>
      <div className="w-full max-w-md">
        <div className="mb-6 text-center text-xl font-semibold text-foreground">
          {t.common.appName}
        </div>
        <div className="rounded-lg border border-border bg-surface p-6 shadow-sm">
          {children}
        </div>
      </div>
    </div>
  );
}
