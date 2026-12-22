import type { ReactNode } from "react";

export type BadgeTone =
  | "neutral"
  | "info"
  | "warning"
  | "success"
  | "danger"
  | "purple";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-surface-high/85 text-foreground",
  info: "bg-info-container/85 text-info",
  warning: "bg-warning-container/85 text-warning",
  success: "bg-success-container/85 text-success",
  danger: "bg-danger-container/85 text-danger",
  purple: "bg-violet-container/85 text-violet",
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
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/55 px-2.5 py-1 text-xs font-medium leading-none shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] backdrop-blur-md ${tones[tone]}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}
