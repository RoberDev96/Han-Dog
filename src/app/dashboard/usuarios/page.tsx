import { Topbar } from "@/components/dashboard/Topbar";
import { getUserManagementAccess } from "@/lib/supabase/user-management";
import { createAdminClient } from "@/lib/supabase/admin";
import { UsersManager } from "@/components/dashboard/UsersManager";
import { redirect } from "next/navigation";

export const instant = false;

export default async function UsersPage() {
  const access = await getUserManagementAccess();
  if (!access) redirect("/dashboard/pedidos");
  const admin = createAdminClient();
  // The signed-in admin or superadmin can read every role through RLS.
  // Keep the service-role client for Auth Admin only.
  const roleResult = await access.supabase
    .from("admin_users")
    .select("user_id, role");
  if (roleResult.error) {
    console.error("Could not load managed user roles:", roleResult.error);
    throw new Error(
      `No pudimos cargar los roles de usuarios: ${roleResult.error.message}`,
    );
  }
  const authUsers: { id: string; email?: string; created_at: string }[] = [];
  for (let page = 1; ; page += 1) {
    const usersResult = await admin.auth.admin.listUsers({
      page,
      perPage: 1000,
    });
    if (usersResult.error) {
      console.error("Could not load Auth users:", usersResult.error);
      throw new Error(
        `No pudimos cargar los usuarios de Auth: ${usersResult.error.message}`,
      );
    }
    authUsers.push(...usersResult.data.users);
    if (usersResult.data.users.length < 1000) break;
  }
  const roles = new Map(
    (roleResult.data ?? []).map((entry) => [entry.user_id, entry.role]),
  );
  const users = authUsers.map((user) => ({
    id: user.id,
    email: user.email ?? "Sin email",
    createdAt: user.created_at,
    role: roles.get(user.id) ?? null,
  }));

  return (
    <>
      <Topbar title="Usuarios" />
      <main className="p-4 md:p-6">
        <UsersManager users={users} />
      </main>
    </>
  );
}
