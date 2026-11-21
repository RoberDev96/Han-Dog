import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "min-h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 text-[var(--ink)] outline-none placeholder:text-[var(--mut)] focus:border-[var(--red)]",
        className,
      )}
      {...props}
    />
  );
}
