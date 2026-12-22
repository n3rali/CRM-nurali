import type { ReactNode } from "react";

export type BadgeTone =
  | "neutral"
  | "info"
  | "warning"
  | "success"
  | "danger"
  | "purple";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-surface-high text-foreground",
  info: "bg-info-container text-info",
  warning: "bg-warning-container text-warning",
  success: "bg-success-container text-success",
  danger: "bg-danger-container text-danger",
  purple: "bg-violet-container text-violet",
};

export function Badge({
  children,
  tone = "neutral",
  dot = false,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  dot?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium leading-none ${tones[tone]}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}
