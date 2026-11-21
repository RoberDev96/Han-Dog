import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-24 w-full resize-y rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-[var(--ink)] outline-none placeholder:text-[var(--mut)] focus:border-[var(--red)]",
        className,
      )}
      {...props}
    />
  );
}
