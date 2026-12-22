import type { HTMLAttributes } from "react";

export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-card border border-border/70 bg-surface p-5 shadow-[0_1px_2px_rgba(21,33,31,0.04)] md:p-6 ${className}`}
      {...props}
    />
  );
}
