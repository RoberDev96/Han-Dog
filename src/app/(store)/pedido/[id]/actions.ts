"use server";

import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { phoneLookupSchema } from "@/lib/validations/phone-lookup";
import { z } from "zod";

const lookupSchema = z.object({
  id: z.string().uuid(),
  phone: phoneLookupSchema.shape.phone,
});

export type OrderLookupResult = { ok: true } | { ok: false; error: string };

export async function lookupOrder(
  id: string,
  phone: string,
): Promise<OrderLookupResult> {
  const parsed = lookupSchema.safeParse({ id, phone: phone.trim() });
  if (!parsed.success)
    return { ok: false, error: "Ingresá un teléfono válido." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_order_public", {
    p_order_id: parsed.data.id,
    p_phone: parsed.data.phone,
  });
  if (error)
    return {
      ok: false,
      error: "No pudimos consultar el pedido. Intentá nuevamente.",
    };
  if (!data)
    return { ok: false, error: "No encontramos un pedido con esos datos." };

  const cookieStore = await cookies();
  cookieStore.set(
    "han_last_order",
    JSON.stringify({ id: parsed.data.id, phone: parsed.data.phone }),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 300,
      path: "/",
    },
  );
  return { ok: true };
}
