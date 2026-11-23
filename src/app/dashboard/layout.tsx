import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { DashboardSession } from "@/components/dashboard/DashboardSession";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/dashboard/actions/auth";
import { connection } from "next/server";
import { Suspense } from "react";

export const instant = false;

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center p-6 text-sm text-(--mut)">
          Cargando dashboard…
        </main>
      }
    >
      <AuthenticatedDashboard>{children}</AuthenticatedDashboard>
    </Suspense>
  );
}

async function AuthenticatedDashboard({ children }: { children: ReactNode }) {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError)
    throw new Error(`Could not verify session: ${userError.message}`);
  if (!user) redirect("/login");

  const { data: adminUser, error: roleError } = await supabase
    .from("admin_users")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();
  if (roleError)
    throw new Error(`Could not verify dashboard role: ${roleError.message}`);
  if (!adminUser) {
    return (
      <main className="grid min-h-screen place-items-center p-6 text-center">
        <div className="max-w-md rounded-3xl border border-(--line) bg-(--card) p-8">
          <h1 className="font-display text-2xl">Sin permisos</h1>
          <p className="mt-2 text-sm text-(--mut)">
            Tu usuario no tiene un rol habilitado para acceder al dashboard.
          </p>
          <form action={logout} className="mt-5">
            <button
              type="submit"
              className="rounded-xl bg-(--red) px-4 py-3 font-extrabold text-white"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-(--bg)">
      <Sidebar role={adminUser.role} />
      <DashboardSession
        identity={{ email: user.email ?? "", role: adminUser.role }}
      >
        <div className="md:pl-65">{children}</div>
      </DashboardSession>
    </div>
  );
}
