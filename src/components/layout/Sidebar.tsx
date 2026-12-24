"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { Dictionary } from "@/lib/i18n";
import type { UserRole } from "@/lib/types";
import { BrandMark } from "./BrandMark";

interface NavItem {
  href: string;
  label: string;
  icon: IconName;
}

export function Sidebar({
  dictionary,
  role,
  open,
  onClose,
}: {
  dictionary: Dictionary;
  role: UserRole;
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const isAdmin = role === "admin";
  const isEmployee = role === "employee";

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const mainItems: NavItem[] = isEmployee
    ? [
        { href: "/kanban", label: dictionary.nav.kanban, icon: "kanban" },
        { href: "/tasks", label: dictionary.nav.tasks, icon: "tasks" },
        { href: "/calendar", label: dictionary.nav.calendar, icon: "calendar" },
      ]
    : [
        { href: "/dashboard", label: dictionary.nav.dashboard, icon: "dashboard" },
        { href: "/customers", label: dictionary.nav.customers, icon: "customers" },
        { href: "/deals", label: dictionary.nav.deals, icon: "deals" },
        { href: "/kanban", label: dictionary.nav.kanban, icon: "kanban" },
        { href: "/tasks", label: dictionary.nav.tasks, icon: "tasks" },
        { href: "/calendar", label: dictionary.nav.calendar, icon: "calendar" },
        { href: "/analytics", label: dictionary.nav.analytics, icon: "analytics" },
        { href: "/simulation", label: dictionary.nav.simulation, icon: "simulation" },
      ];

  const secondaryItems: NavItem[] = isEmployee
    ? []
    : [
        ...(isAdmin
          ? [{ href: "/admin/users", label: dictionary.nav.admin, icon: "admin" as IconName }]
          : []),
        { href: "/settings", label: dictionary.nav.settings, icon: "settings" },
      ];

  function renderItem(item: NavItem) {
    const active = pathname === item.href || pathname.startsWith(item.href + "/");
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onClose}
        aria-current={active ? "page" : undefined}
        className={`group flex items-center gap-3 rounded-full px-2.5 py-2 text-sm font-semibold transition-all ${
          active
            ? "bg-surface text-foreground shadow-[0_14px_28px_-20px_rgba(21,31,24,0.55)]"
            : "bg-surface/45 text-muted hover:bg-surface/85 hover:text-foreground"
        }`}
      >
        <span
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-colors ${
            active
              ? "border-transparent bg-primary text-primary-on"
              : "border-border bg-surface-low text-foreground/65 group-hover:text-foreground"
          }`}
        >
          <Icon name={item.icon} className="h-4 w-4" />
        </span>
        <span className="truncate">{item.label}</span>
        {active && (
          <span className="ml-auto mr-2 h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
        )}
      </Link>
    );
  }

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label={dictionary.common.close}
          className="fixed inset-0 z-30 cursor-default bg-foreground/25 md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        aria-label={dictionary.common.menu}
        className={`fixed inset-y-0 left-0 z-40 flex w-[268px] flex-col border-r border-border/70 bg-background p-4 transition-transform duration-200 ease-out md:sticky md:top-0 md:h-screen md:shrink-0 md:translate-x-0 md:border-0 md:bg-transparent ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-7 flex items-center justify-between gap-2 px-2 pt-1">
          <Link
            href={isEmployee ? "/kanban" : "/dashboard"}
            onClick={onClose}
            className="flex min-w-0 items-center gap-3 rounded-field"
          >
            <BrandMark className="h-10 w-10" />
            <span className="flex min-w-0 items-center text-[17px] font-extrabold tracking-[-0.03em] text-foreground">
              <span className="truncate">{dictionary.common.appName}</span>
              <span
                className="ml-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent shadow-[0_0_0_1px_rgba(29,59,42,0.14)]"
                aria-hidden="true"
              />
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label={dictionary.common.close}
            className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-foreground md:hidden"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-col gap-1.5" aria-label={dictionary.common.menu}>
          {mainItems.map(renderItem)}
        </nav>

        <div className="mt-auto border-t border-border/70 pt-4">
          <nav className="flex flex-col gap-1.5" aria-label={dictionary.common.menu}>
            {secondaryItems.map(renderItem)}
          </nav>
        </div>
      </aside>
    </>
  );
}
