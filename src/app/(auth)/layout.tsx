import type { ReactNode } from "react";
import { BrandMark } from "@/components/layout/BrandMark";
import { LocaleSwitcher } from "@/components/layout/LocaleSwitcher";
import { Icon } from "@/components/ui/Icon";
import { getDictionary, getLocale } from "@/lib/i18n";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  const t = getDictionary(locale);

  const points = [t.auth.heroPoint1, t.auth.heroPoint2, t.auth.heroPoint3];

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="hidden bg-primary p-10 text-primary-foreground lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="flex items-center gap-3">
          <BrandMark onPrimary className="h-11 w-11" />
          <span className="text-lg font-semibold tracking-tight">{t.common.appName}</span>
        </div>

        <div className="max-w-md">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">
            {t.auth.heroTitle}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/80">{t.auth.heroDescription}</p>
          <ul className="mt-8 space-y-3.5 text-sm text-white/90">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/15">
                  <Icon name="check" className="h-4 w-4" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex h-20 items-end gap-2 opacity-70" aria-hidden="true">
          {[34, 58, 44, 76, 52, 66].map((height, index) => (
            <span
              key={index}
              className="w-7 rounded-t-lg bg-white/25"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between gap-3 p-4 md:p-6 lg:justify-end">
          <div className="flex items-center gap-2.5 lg:hidden">
            <BrandMark className="h-9 w-9" />
            <span className="text-base font-semibold tracking-tight text-foreground">
              {t.common.appName}
            </span>
          </div>
          <LocaleSwitcher locale={locale} label={t.settings.language} />
        </div>

        <div className="flex flex-1 items-center justify-center px-4 pb-10 md:px-8">
          <div className="w-full max-w-md rounded-card border border-border/70 bg-surface p-6 shadow-[0_1px_2px_rgba(21,33,31,0.04)] md:p-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
