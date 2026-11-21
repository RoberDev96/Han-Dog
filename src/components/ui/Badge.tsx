import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
export function Badge({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full bg-[var(--yel)] px-2.5 py-1 text-xs font-extrabold text-[var(--ink)]",
        className,
      )}
    >
      {children}
    </span>
  );
}
