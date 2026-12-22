"use client";

import { useState, type ReactNode } from "react";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Profile } from "@/lib/types";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

export function AppShell({
  children,
  dictionary,
  locale,
  isAdmin,
  profile,
}: {
  children: ReactNode;
  dictionary: Dictionary;
  locale: Locale;
  isAdmin: boolean;
  profile: Profile;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        dictionary={dictionary}
        isAdmin={isAdmin}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          dictionary={dictionary}
          locale={locale}
          profile={profile}
          menuOpen={menuOpen}
          onMenuClick={() => setMenuOpen(true)}
        />
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
