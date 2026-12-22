"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { Dictionary } from "@/lib/i18n";
import { BrandMark } from "./BrandMark";

interface NavItem {
  href: string;
  label: string;
  icon: IconName;
}

export function Sidebar({
  dictionary,
  isAdmin,
  open,
  onClose,
}: {
  dictionary: Dictionary;
  isAdmin: boolean;
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const mainItems: NavItem[] = [
    { href: "/dashboard", label: dictionary.nav.dashboard, icon: "dashboard" },
    { href: "/customers", label: dictionary.nav.customers, icon: "customers" },
    { href: "/deals", label: dictionary.nav.deals, icon: "deals" },
    { href: "/kanban", label: dictionary.nav.kanban, icon: "kanban" },
    { href: "/tasks", label: dictionary.nav.tasks, icon: "tasks" },
    { href: "/analytics", label: dictionary.nav.analytics, icon: "analytics" },
    { href: "/simulation", label: dictionary.nav.simulation, icon: "simulation" },
  ];

  const secondaryItems: NavItem[] = [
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
        className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-all ${
          active
            ? "bg-white/80 font-semibold text-primary shadow-[0_4px_14px_rgba(9,54,60,0.09),inset_0_1px_0_rgba(255,255,255,0.95)]"
            : "text-foreground/80 hover:bg-white/45 hover:text-foreground"
        }`}
      >
        <Icon name={item.icon} className="h-5 w-5 shrink-0" />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  }

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label={dictionary.common.close}
          className="fixed inset-0 z-30 cursor-default bg-foreground/25 backdrop-blur-[2px] md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        aria-label={dictionary.common.menu}
        className={`fixed inset-y-0 left-0 z-40 flex w-[268px] flex-col p-4 transition-transform duration-200 ease-out md:sticky md:top-3 md:m-3 md:mr-0 md:h-[calc(100vh-1.5rem)] md:shrink-0 md:translate-x-0 md:rounded-[1.75rem] glass-panel ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-6 flex items-center justify-between gap-2 px-1">
          <Link
            href="/dashboard"
            onClick={onClose}
            className="flex min-w-0 items-center gap-3 rounded-field"
          >
            <BrandMark className="h-10 w-10" />
            <span className="truncate text-base font-semibold tracking-tight text-foreground">
              {dictionary.common.appName}
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label={dictionary.common.close}
            className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-white/55 hover:text-foreground md:hidden"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-col gap-1" aria-label={dictionary.common.menu}>
          {mainItems.map(renderItem)}
        </nav>

        <div className="mt-auto border-t border-border/70 pt-4">
          <nav className="flex flex-col gap-1" aria-label={dictionary.common.menu}>
            {secondaryItems.map(renderItem)}
          </nav>
        </div>
      </aside>
    </>
  );
}
