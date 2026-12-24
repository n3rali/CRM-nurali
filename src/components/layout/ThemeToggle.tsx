"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import type { Theme } from "@/lib/theme";

function applyTheme(theme: Theme) {
  document.cookie = `theme=${theme}; path=/; max-age=31536000; samesite=lax`;
  document.documentElement.dataset.theme = theme;
}

export function ThemeToggle({
  theme,
  label,
  lightLabel,
  darkLabel,
}: {
  theme: Theme;
  label: string;
  lightLabel: string;
  darkLabel: string;
}) {
  const [current, setCurrent] = useState<Theme>(theme);

  function change(next: Theme) {
    applyTheme(next);
    setCurrent(next);
  }

  const options: { value: Theme; label: string; icon: "sun" | "moon" }[] = [
    { value: "light", label: lightLabel, icon: "sun" },
    { value: "dark", label: darkLabel, icon: "moon" },
  ];

  return (
    <div
      role="group"
      aria-label={label}
      className="flex items-center gap-0.5 rounded-full border border-border bg-surface p-1 shadow-[0_8px_20px_-18px_rgba(21,31,24,0.5)]"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-label={option.label}
          title={option.label}
          aria-pressed={current === option.value}
          onClick={() => change(option.value)}
          className={`grid h-7 w-7 cursor-pointer place-items-center rounded-full transition-colors ${
            current === option.value
              ? "bg-primary text-primary-on"
              : "text-muted hover:text-foreground"
          }`}
        >
          <Icon name={option.icon} className="h-3.5 w-3.5" />
        </button>
      ))}
    </div>
  );
}
