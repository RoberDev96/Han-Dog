"use client";
import { LogOut, Search } from "lucide-react";
import { useDashboardSession } from "@/components/dashboard/DashboardSession";
import { logout } from "@/app/dashboard/actions/auth";
export function Topbar({ title }: { title: string }) {
  const { email, role } = useDashboardSession();
  return (
    <header className="flex h-16 items-center border-b border-[var(--line)] bg-[var(--card)] px-4 pl-16 md:px-6 md:pl-6">
      <h1 className="font-display text-lg">{title}</h1>
      <div className="ml-auto hidden items-center gap-2 rounded-xl border border-[var(--line)] px-3 md:flex">
        <Search size={16} />
        <input
          aria-label="Buscar"
          placeholder="Búsqueda global no disponible"
          title="La búsqueda global todavía no está disponible"
          disabled
          className="h-9 w-52 cursor-not-allowed bg-transparent text-[var(--mut)] outline-none placeholder:text-[var(--mut)]"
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
      <form action={logout} className="ml-2">
        <button
          type="submit"
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--line)] px-3 text-sm font-bold hover:bg-[var(--line)]"
        >
          <LogOut size={17} />
          <span className="hidden sm:inline">Cerrar sesión</span>
        </button>
      </form>
    </header>
  );
}
