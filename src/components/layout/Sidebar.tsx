"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dictionary } from "@/lib/i18n";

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

  const items = [
    { href: "/dashboard", label: dictionary.nav.dashboard },
    { href: "/customers", label: dictionary.nav.customers },
    { href: "/deals", label: dictionary.nav.deals },
    { href: "/kanban", label: dictionary.nav.kanban },
    { href: "/tasks", label: dictionary.nav.tasks },
    { href: "/analytics", label: dictionary.nav.analytics },
    ...(isAdmin ? [{ href: "/admin/users", label: dictionary.nav.admin }] : []),
    { href: "/settings", label: dictionary.nav.settings },
  ];

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/30 md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-border bg-surface p-4 transition-transform md:static md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-6 px-2 text-lg font-semibold text-foreground">
          {dictionary.common.appName}
        </div>
        <nav className="flex flex-col gap-1">
          {items.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-background"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
