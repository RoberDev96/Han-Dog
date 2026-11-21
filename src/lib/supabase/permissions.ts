import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireAdminRole() {
  const supabase = await createClient();
  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error)
    throw new Error(`Could not verify admin permissions: ${error.message}`);
  if (!isAdmin) redirect("/dashboard/pedidos");
}
