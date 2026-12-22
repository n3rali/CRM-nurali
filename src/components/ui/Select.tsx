import type { SelectHTMLAttributes } from "react";

export function Select({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`glass-input h-11 w-full cursor-pointer rounded-field px-3.5 text-sm text-foreground outline-none transition focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15 disabled:border-border disabled:bg-surface-low disabled:text-muted ${className}`}
      {...props}
    />
  );
}
