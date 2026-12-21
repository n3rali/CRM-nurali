"use client";

import { Button } from "@/components/ui/Button";
import { logoutAction } from "@/lib/actions/auth";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Profile } from "@/lib/types";
import { LocaleSwitcher } from "./LocaleSwitcher";

export function Header({
  dictionary,
  locale,
  profile,
  onMenuClick,
}: {
  dictionary: Dictionary;
  locale: Locale;
  profile: Profile;
  onMenuClick: () => void;
}) {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3 md:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label={dictionary.common.openMenu}
        className="rounded-lg border border-border px-2.5 py-1.5 text-sm md:hidden"
      >
        ☰
      </button>
      <div className="hidden min-w-0 text-sm md:block">
        <span className="font-medium text-foreground">
          {profile.full_name || profile.email}
        </span>
        <span className="ml-2 text-muted">
          {profile.role === "admin"
            ? dictionary.admin.roleAdmin
            : dictionary.admin.roleManager}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <LocaleSwitcher locale={locale} />
        <form action={logoutAction}>
          <Button type="submit" variant="secondary" className="px-3 py-1.5">
            {dictionary.common.logout}
          </Button>
        </form>
      </div>
    </header>
  );
}
