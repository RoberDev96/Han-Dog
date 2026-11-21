import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
export function Select({
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "min-h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 text-[var(--ink)] outline-none focus:border-[var(--red)]",
        className,
      )}
      {...props}
    />
  );
}
