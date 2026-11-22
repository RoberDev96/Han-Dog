"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Tags,
  Settings,
  Store,
  Menu,
  X,
  Users,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { logout } from "@/app/dashboard/actions/auth";

const nav: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  adminOnly?: boolean;
}[] = [
  { href: "/dashboard", label: "Resumen", icon: LayoutDashboard },
  { href: "/dashboard/pedidos", label: "Pedidos", icon: ShoppingBag },
  {
    href: "/dashboard/reportes",
    label: "Reportes",
    icon: ChartNoAxesColumnIncreasing,
  },
  { href: "/dashboard/productos", label: "Productos", icon: Package },
  { href: "/dashboard/categorias", label: "Categorías", icon: Tags },
  { href: "/dashboard/ajustes", label: "Ajustes", icon: Settings },
  {
    href: "/dashboard/usuarios",
    label: "Usuarios",
    icon: Users,
    adminOnly: true,
  },
];
export function Sidebar({ role }: { role: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Abrir menú"
        className="fixed left-4 top-4 z-40 grid h-10 w-10 place-items-center rounded-xl bg-[var(--card)] shadow md:hidden"
      >
        <Menu size={20} />
      </button>
      {open && (
        <button
          aria-label="Cerrar menú"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[var(--line)] bg-[var(--card)] p-4 transition-transform md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="font-display text-xl">
            HAN DOG
          </Link>
          <button
            onClick={() => setOpen(false)}
            aria-label="Cerrar menú"
            className="md:hidden"
          >
            <X />
          </button>
        </div>
        <nav className="mt-8 grid gap-1">
          {nav
            .filter(
              (item) =>
                (!item.adminOnly ||
                  role === "admin" ||
                  role === "superadmin") &&
                (role !== "staff" || item.href === "/dashboard/pedidos"),
            )
            .map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold",
                    active
                      ? "bg-[var(--ink)] text-[var(--bg)]"
                      : "hover:bg-[var(--line)]",
                  )}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              );
            })}
        </nav>
        <div className="mt-auto grid gap-2">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl border border-[var(--line)] px-3 py-3 text-sm font-bold"
          >
            <Store size={18} />
            Ver tienda
          </Link>
          <p className="px-3 text-xs font-bold uppercase text-[var(--mut)]">
            {role}
          </p>
          <form action={logout}>
            <button
              type="submit"
              className="w-full rounded-xl px-3 py-3 text-left text-sm font-bold hover:bg-[var(--line)]"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
