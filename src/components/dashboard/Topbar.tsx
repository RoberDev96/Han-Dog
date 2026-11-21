"use client";
import { Search } from "lucide-react";
import { useDashboardSession } from "@/components/dashboard/DashboardSession";
export function Topbar({ title }: { title: string }) {
  const { email, role } = useDashboardSession();
  return (
    <header className="flex h-16 items-center border-b border-[var(--line)] bg-[var(--card)] px-4 pl-16 md:px-6 md:pl-6">
      <h1 className="font-display text-lg">{title}</h1>
      <div className="ml-auto hidden items-center gap-2 rounded-xl border border-[var(--line)] px-3 md:flex">
        <Search size={16} />
        <input
          aria-label="Buscar"
          placeholder="Buscar..."
          className="h-9 w-48 bg-transparent outline-none"
        />
      </div>
      <div className="ml-3 hidden text-right sm:block">
        <p className="max-w-40 truncate text-xs font-bold">{email}</p>
        <p className="text-[10px] font-extrabold uppercase text-[var(--mut)]">
          {role}
        </p>
      </div>
      <div
        className="ml-3 grid h-9 w-9 place-items-center rounded-full bg-[var(--yel)] text-sm font-extrabold"
        title={`${email} · ${role}`}
      >
        {(email?.[0] ?? "H").toUpperCase()}
      </div>
    </header>
  );
}
