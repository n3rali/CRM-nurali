import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "inverse";
export type ButtonSize = "sm" | "md";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-b from-[#0b8390] via-[#006874] to-[#005a64] text-primary-foreground shadow-[0_6px_18px_rgba(0,104,116,0.3),inset_0_1px_0_rgba(255,255,255,0.38)] hover:brightness-110 active:brightness-95",
  secondary:
    "glass-input text-foreground hover:bg-white/80",
  ghost: "text-foreground hover:bg-white/50",
  danger:
    "bg-gradient-to-b from-[#c9362d] via-[#b3261e] to-[#961c16] text-white shadow-[0_6px_18px_rgba(179,38,30,0.28),inset_0_1px_0_rgba(255,255,255,0.35)] hover:brightness-110 active:brightness-95",
  inverse:
    "bg-white/88 text-primary shadow-[0_4px_14px_rgba(0,47,53,0.18),inset_0_1px_0_#fff] backdrop-blur-xl hover:bg-white",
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
  return `inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 ${sizes[size]} ${variants[variant]} ${className}`;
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
