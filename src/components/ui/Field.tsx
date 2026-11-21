import type { ReactNode } from "react";
export function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-extrabold">{label}</span>
      {children}
      {error && (
        <span className="block text-xs font-bold text-[var(--red)]">
          {error}
        </span>
      )}
    </label>
  );
}
