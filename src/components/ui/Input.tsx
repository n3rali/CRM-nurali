import type { InputHTMLAttributes } from "react";

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`field h-11 px-3.5 text-sm ${className}`} {...props} />;
}
