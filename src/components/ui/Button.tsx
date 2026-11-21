import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
};
export function Button({ className, variant = "primary", ...props }: Props) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-extrabold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" &&
          "bg-[var(--red)] text-white shadow-[0_8px_20px_rgba(232,55,44,.18)]",
        variant === "secondary" &&
          "border border-[var(--line)] bg-[var(--card)] text-[var(--ink)]",
        variant === "ghost" && "text-[var(--ink)] hover:bg-[var(--line)]",
        variant === "danger" && "bg-[var(--ink)] text-[var(--bg)]",
        className,
      )}
      {...props}
    />
  );
}
