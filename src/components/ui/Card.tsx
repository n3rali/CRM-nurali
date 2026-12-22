import type { HTMLAttributes } from "react";

export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`panel min-w-0 rounded-card p-5 md:p-6 ${className}`} {...props} />;
}
