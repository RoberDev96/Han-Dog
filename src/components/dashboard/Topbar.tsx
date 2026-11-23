"use client";
import { LogOut } from "lucide-react";
import { useDashboardSession } from "@/components/dashboard/DashboardSession";
import { logout } from "@/app/dashboard/actions/auth";
export function Topbar({ title }: { title: string }) {
  const { email, role } = useDashboardSession();
  return (
    <header className="flex h-16 items-center border-b border-(--line) bg-(--card) px-4 pl-16 md:px-6 md:pl-6">
      <h1 className="font-display text-lg">{title}</h1>
      <div className="ml-auto flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="max-w-40 truncate text-xs font-bold">{email}</p>
          <p className="text-[10px] font-extrabold uppercase text-(--mut)">
            {role}
          </p>
        </div>
        <div
          className="grid h-9 w-9 place-items-center rounded-full bg-(--yel) text-sm font-extrabold"
          title={`${email} · ${role}`}
        >
          {(email?.[0] ?? "H").toUpperCase()}
        </div>
        <form action={logout}>
          <button
            type="submit"
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-(--line) px-3 text-sm font-bold hover:bg-(--line)"
          >
            <LogOut size={17} />
            <span className="hidden sm:inline">Cerrar sesión</span>
          </button>
        </form>
      </div>
    </header>
  );
}
