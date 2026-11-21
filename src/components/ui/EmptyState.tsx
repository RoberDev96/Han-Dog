import type { ReactNode } from "react";
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-[var(--line)] px-6 py-12 text-center">
      <div className="text-4xl">🍔</div>
      <h2 className="mt-3 font-display text-xl">{title}</h2>
      <p className="mt-2 text-sm text-[var(--mut)]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
