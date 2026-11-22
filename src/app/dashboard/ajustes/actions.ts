"use server";

import { revalidatePath } from "next/cache";
import { getAdminActionClient } from "@/lib/supabase/admin-actions";
import { settingsSchema } from "@/lib/validations/settings";

export async function saveSettings(input: unknown) {
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Revisá los ajustes.",
    };
  }

  const access = await getAdminActionClient();
  if (!access.ok) return access;

  const { error } = await access.supabase
    .from("store_settings")
    .update({
      store_name: parsed.data.storeName,
      is_open: parsed.data.isOpen,
      payment_cash: parsed.data.paymentCash,
      payment_transfer: parsed.data.paymentTransfer,
      payment_transfer_alias: parsed.data.transferAlias,
      whatsapp: parsed.data.whatsapp,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .select("id")
    .single();
  if (error) {
    console.error("Could not save store settings:", error);
    return { ok: false as const, error: "No pudimos guardar los ajustes." };
  }

  revalidatePath("/");
  revalidatePath("/checkout");
  revalidatePath("/dashboard/ajustes");
  return { ok: true as const };
}
