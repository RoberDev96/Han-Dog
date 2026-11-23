import type { ReactNode } from "react";

export function DashboardTable({
  headers,
  children,
  className = "",
}: {
  headers: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className={`w-full text-left text-sm ${className}`}>
        <thead className="text-[var(--mut)]">
          <tr>{headers}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
