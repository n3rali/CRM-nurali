import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { requireUser } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";
import { getTheme } from "@/lib/theme";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { profile } = await requireUser();
  const locale = await getLocale();
  const theme = await getTheme();
  const dictionary = getDictionary(locale);

  return (
    <AppShell
      dictionary={dictionary}
      locale={locale}
      theme={theme}
      role={profile.role}
      profile={profile}
    >
      {children}
    </AppShell>
  );
}
