"use client";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { logoutAction } from "@/lib/actions/auth";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Theme } from "@/lib/theme";
import type { Profile } from "@/lib/types";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { ThemeToggle } from "./ThemeToggle";

function initials(name: string, email: string) {
  const source = name.trim() || email;
  const parts = source.split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part[0] ?? "");
  return (letters.join("") || email.slice(0, 1)).toUpperCase();
}

export function Header({
  dictionary,
  locale,
  theme,
  profile,
  menuOpen,
  onMenuClick,
}: {
  dictionary: Dictionary;
  locale: Locale;
  theme: Theme;
  profile: Profile;
  menuOpen: boolean;
  onMenuClick: () => void;
}) {
  const displayName = profile.full_name || profile.email;
  const roleLabel =
    profile.role === "admin"
      ? dictionary.admin.roleAdmin
      : profile.role === "manager"
        ? dictionary.admin.roleManager
        : dictionary.admin.roleEmployee;

  return (
    <header className="flex items-center justify-between gap-3 px-4 pb-2 pt-4 md:px-6 md:pt-5 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label={dictionary.common.openMenu}
          aria-expanded={menuOpen}
          className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-surface text-foreground shadow-[0_8px_20px_-18px_rgba(21,31,24,0.5)] transition-colors hover:bg-surface-high md:hidden"
        >
          <Icon name="menu" className="h-5 w-5" />
        </button>
        <div className="hidden min-w-0 items-center gap-3 rounded-full border border-border bg-surface/75 py-1.5 pl-1.5 pr-4 shadow-[0_8px_20px_-18px_rgba(21,31,24,0.5)] md:flex">
          <span
            aria-hidden="true"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-xs font-extrabold text-primary-on"
          >
            {initials(profile.full_name, profile.email)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-bold text-foreground">{displayName}</p>
            <p className="text-[11px] font-medium text-muted">
              {roleLabel}
            </p>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <ThemeToggle
          theme={theme}
          label={dictionary.settings.theme}
          lightLabel={dictionary.settings.themeLight}
          darkLabel={dictionary.settings.themeDark}
        />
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
