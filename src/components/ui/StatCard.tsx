import { Icon, type IconName } from "./Icon";

type StatTone = "surface" | "rose" | "lime";

const tones: Record<
  StatTone,
  { card: string; label: string; value: string; hint: string; icon: string }
> = {
  surface: {
    card: "panel rounded-card p-5",
    label: "text-muted",
    value: "num-dots text-foreground",
    hint: "text-muted",
    icon: "border border-border bg-surface-low text-primary",
  },
  rose: {
    card: "relative overflow-hidden rounded-card border border-white/40 bg-[radial-gradient(80%_100%_at_88%_12%,#ff9dbb_0%,rgba(255,157,187,0)_55%),linear-gradient(150deg,#a82354_0%,#b32959_55%,#c03463_100%)] p-5 text-white shadow-[0_28px_50px_-30px_rgba(168,35,84,0.65)]",
    label: "text-white/85",
    value: "num-dots num-dots-light text-white",
    hint: "text-white/90",
    icon: "border border-white/30 bg-white/20 text-white",
  },
  lime: {
    card: "relative overflow-hidden rounded-card border border-white/50 bg-[linear-gradient(160deg,#eff9c4_0%,#c9f04b_55%,#8fce3f_100%)] p-5 text-accent-foreground shadow-[0_28px_50px_-32px_rgba(143,206,63,0.7)]",
    label: "text-accent-foreground/70",
    value: "num-dots text-accent-foreground",
    hint: "text-accent-foreground/75",
    icon: "border border-white/50 bg-white/40 text-accent-foreground",
  },
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "surface",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: IconName;
  tone?: StatTone;
}) {
  const style = tones[tone];

  return (
    <div className={style.card}>
      <div className="flex items-start justify-between gap-3">
        <p
          className={`text-[11px] font-bold uppercase leading-tight tracking-[0.09em] ${style.label}`}
        >
          {label}
        </p>
        {icon && (
          <span
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${style.icon}`}
          >
            <Icon name={icon} className="h-4 w-4" />
          </span>
        )}
      </div>
      <p
        className={`mt-5 break-words text-[clamp(1.7rem,2.6vw,2.35rem)] font-extrabold leading-none tracking-[-0.03em] ${style.value}`}
      >
        {value}
      </p>
      {hint && <p className={`mt-3 text-xs font-medium leading-relaxed ${style.hint}`}>{hint}</p>}
    </div>
  );
}
