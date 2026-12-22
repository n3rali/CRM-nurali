import type { InputHTMLAttributes } from "react";

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`h-11 w-full rounded-field border border-outline/70 bg-surface px-3.5 text-sm text-foreground outline-none transition placeholder:text-muted/70 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15 disabled:border-border disabled:bg-surface-low disabled:text-muted ${className}`}
      {...props}
    />
  );
}
