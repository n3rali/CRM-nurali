import { Icon, type IconName } from "./Icon";

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: IconName;
}) {
  return (
    <div className="glass-tile rounded-card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        {icon && (
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/65 text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_8px_rgba(9,54,60,0.07)]">
            <Icon name={icon} className="h-5 w-5" />
          </span>
        )}
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground tabular-nums md:text-3xl">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs font-medium text-muted">{hint}</p>}
    </div>
  );
}
