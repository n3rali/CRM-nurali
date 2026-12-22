import type { SelectHTMLAttributes } from "react";

export function Select({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`field h-11 cursor-pointer px-3.5 text-sm ${className}`} {...props} />
  );
}
