import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function getUserManagementAccess() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) return null;

  const { data, error } = await supabase
    .from("admin_users")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error("No pudimos verificar tus permisos.");
  if (data?.role !== "admin" && data?.role !== "superadmin") return null;

  return { user, role: data.role, supabase };
}
