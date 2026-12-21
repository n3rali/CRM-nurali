import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { requireUser } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { profile } = await requireUser();
  const locale = await getLocale();
  const dictionary = getDictionary(locale);

  return (
    <AppShell
      dictionary={dictionary}
      locale={locale}
      isAdmin={profile.role === "admin"}
      profile={profile}
    >
      {children}
    </AppShell>
  );
}
