import type { TextareaHTMLAttributes } from "react";

export function Textarea({
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`glass-input min-h-24 w-full rounded-field px-3.5 py-3 text-sm text-foreground outline-none transition placeholder:text-muted/70 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15 disabled:border-border disabled:bg-surface-low disabled:text-muted ${className}`}
      {...props}
    />
  );
}
