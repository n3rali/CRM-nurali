import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.4rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-2.5 inline-flex max-w-full items-center gap-2 rounded-full border border-white/80 bg-surface/85 px-3.5 py-1.5 text-xs font-medium leading-relaxed text-muted shadow-[0_8px_20px_-18px_rgba(21,31,24,0.5)]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
