"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { OrderStatus } from "@/types";

const updateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum([
    "pending",
    "confirmed",
    "preparing",
    "ready",
    "delivered",
    "cancelled",
  ]),
});

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const parsed = updateSchema.safeParse({ id, status });
  if (!parsed.success)
    return { ok: false as const, error: "El estado del pedido no es válido." };

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError)
    return { ok: false as const, error: "No pudimos verificar tu sesión." };
  if (!user)
    return { ok: false as const, error: "Iniciá sesión para continuar." };

  const { data, error } = await supabase.rpc("update_order_status", {
    p_order_id: parsed.data.id,
    p_status: parsed.data.status,
  });
  if (error || !data)
    return {
      ok: false as const,
      error: "No se pudo actualizar el estado del pedido.",
    };
  revalidatePath("/dashboard/pedidos");
  revalidatePath("/dashboard");
  return { ok: true as const };
}
