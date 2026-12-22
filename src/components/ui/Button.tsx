import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "inverse";
export type ButtonSize = "sm" | "md";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover",
  secondary: "border border-outline/70 bg-surface text-foreground hover:bg-surface-low",
  ghost: "text-foreground hover:bg-surface-low",
  danger: "bg-danger text-white hover:bg-danger-hover",
  inverse: "bg-surface text-primary hover:bg-primary-container",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-xs",
  md: "h-11 px-4 text-sm",
};

export function buttonStyles(
  variant: ButtonVariant = "primary",
  className = "",
  size: ButtonSize = "md",
) {
  return `inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 ${sizes[size]} ${variants[variant]} ${className}`;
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
