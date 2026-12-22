"use client";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { logoutAction } from "@/lib/actions/auth";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Profile } from "@/lib/types";
import { LocaleSwitcher } from "./LocaleSwitcher";

function initials(name: string, email: string) {
  const source = name.trim() || email;
  const parts = source.split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part[0] ?? "");
  return (letters.join("") || email.slice(0, 1)).toUpperCase();
}

export function Header({
  dictionary,
  locale,
  profile,
  menuOpen,
  onMenuClick,
}: {
  dictionary: Dictionary;
  locale: Locale;
  profile: Profile;
  menuOpen: boolean;
  onMenuClick: () => void;
}) {
  const displayName = profile.full_name || profile.email;

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border/70 bg-surface/90 px-4 py-3 backdrop-blur md:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label={dictionary.common.openMenu}
          aria-expanded={menuOpen}
          className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-foreground transition-colors hover:bg-surface-low md:hidden"
        >
          <Icon name="menu" className="h-5 w-5" />
        </button>
        <div className="hidden min-w-0 items-center gap-3 md:flex">
          <span
            aria-hidden="true"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-container text-sm font-semibold text-on-primary-container"
          >
            {initials(profile.full_name, profile.email)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
            <p className="text-xs text-muted">
              {profile.role === "admin"
                ? dictionary.admin.roleAdmin
                : dictionary.admin.roleManager}
            </p>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <LocaleSwitcher locale={locale} label={dictionary.settings.language} />
        <form action={logoutAction}>
          <Button type="submit" variant="secondary" size="sm">
            <Icon name="logout" className="h-4 w-4" />
            {dictionary.common.logout}
          </Button>
        </form>
      </div>
    </header>
  );
}
