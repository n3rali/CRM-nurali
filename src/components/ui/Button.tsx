import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "inverse";
export type ButtonSize = "sm" | "md";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-primary-foreground shadow-[0_12px_24px_-14px_rgba(29,59,42,0.85)] hover:bg-primary-hover active:translate-y-px",
  secondary:
    "border border-border bg-surface text-foreground shadow-[0_8px_18px_-14px_rgba(21,31,24,0.45)] hover:bg-surface-high",
  ghost: "text-foreground/75 hover:bg-surface-high/60 hover:text-foreground",
  danger:
    "bg-danger-solid text-danger-on shadow-[0_12px_24px_-14px_rgba(179,73,60,0.8)] hover:bg-danger-solid-hover active:translate-y-px",
  inverse:
    "bg-primary-foreground text-primary shadow-[0_10px_24px_-16px_rgba(0,0,0,0.45)] hover:bg-primary-foreground/90",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs",
  md: "h-11 px-5 text-sm",
};

export function buttonStyles(
  variant: ButtonVariant = "primary",
  className = "",
  size: ButtonSize = "md",
) {
  return `inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-semibold tracking-[-0.01em] transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 ${sizes[size]} ${variants[variant]} ${className}`;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return <button type={type} className={buttonStyles(variant, className, size)} {...props} />;
}
