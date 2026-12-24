import type { ReactNode } from "react";
import { BrandMark } from "@/components/layout/BrandMark";
import { LocaleSwitcher } from "@/components/layout/LocaleSwitcher";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Icon } from "@/components/ui/Icon";
import { getDictionary, getLocale } from "@/lib/i18n";
import { getTheme } from "@/lib/theme";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  const theme = await getTheme();
  const t = getDictionary(locale);

  const points = [t.auth.heroPoint1, t.auth.heroPoint2, t.auth.heroPoint3];
  const bars = [34, 52, 42, 66, 56, 80, 62, 90, 70, 96, 68, 78, 54, 62, 44];

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <aside className="panel-hero m-4 hidden rounded-[2rem] p-10 lg:flex lg:flex-col lg:justify-between xl:m-6 xl:p-14">
        <div className="flex items-center gap-3">
          <BrandMark onPrimary className="h-11 w-11" />
          <span className="text-lg font-extrabold tracking-[-0.03em]">{t.common.appName}</span>
        </div>

        <div className="max-w-lg">
          <h2 className="text-4xl font-semibold leading-[1.08] tracking-[-0.03em] xl:text-[2.75rem]">
            {t.auth.heroTitle}
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/85">
            {t.auth.heroDescription}
          </p>
          <ul className="mt-8 space-y-3.5 text-sm font-medium text-white/95">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/20">
                  <Icon name="check" className="h-4 w-4" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex h-24 items-end gap-1.5" aria-hidden="true">
          {bars.map((height, index) => (
            <span
              key={index}
              className="dot-bars w-2 rounded-full opacity-80"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between gap-3 p-4 md:p-6 lg:justify-end">
          <div className="flex items-center gap-2.5 lg:hidden">
            <BrandMark className="h-9 w-9" />
            <span className="text-base font-extrabold tracking-[-0.03em] text-foreground">
              {t.common.appName}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle
              theme={theme}
              label={t.settings.theme}
              lightLabel={t.settings.themeLight}
              darkLabel={t.settings.themeDark}
            />
            <LocaleSwitcher locale={locale} label={t.settings.language} />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 pb-10 md:px-8">
          <div className="panel w-full max-w-md rounded-[2rem] p-6 md:p-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
