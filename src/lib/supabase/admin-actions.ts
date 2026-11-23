import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function getAdminActionClient() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    console.error("Could not verify admin action session:", userError);
    return { ok: false as const, error: "No pudimos verificar tu sesión." };
  }
  if (!user) {
    return { ok: false as const, error: "Iniciá sesión para continuar." };
  }

  const { data: isAdmin, error: roleError } = await supabase.rpc("is_admin");
  if (roleError) {
    console.error("Could not verify admin action role:", roleError);
    return {
      ok: false as const,
      error: "No pudimos verificar tus permisos.",
    };
  }
  if (!isAdmin) {
    return { ok: false as const, error: "No tenés permisos para esta acción." };
  }

  return { ok: true as const, supabase, user };
}
