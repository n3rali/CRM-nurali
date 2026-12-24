"use client";

import { useState, type ReactNode } from "react";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Theme } from "@/lib/theme";
import type { Profile, UserRole } from "@/lib/types";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

export function AppShell({
  children,
  dictionary,
  locale,
  theme,
  role,
  profile,
}: {
  children: ReactNode;
  dictionary: Dictionary;
  locale: Locale;
  theme: Theme;
  role: UserRole;
  profile: Profile;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <Sidebar
        dictionary={dictionary}
        role={role}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          dictionary={dictionary}
          locale={locale}
          theme={theme}
          profile={profile}
          menuOpen={menuOpen}
          onMenuClick={() => setMenuOpen(true)}
        />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-8 pt-2 md:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
