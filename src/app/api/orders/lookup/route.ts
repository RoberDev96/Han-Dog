import { cookies } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { phoneLookupSchema } from "@/lib/validations/phone-lookup";

const lookupSchema = z.object({
  id: z.string().uuid(),
  phone: phoneLookupSchema.shape.phone,
});

type LookupResult = { ok: true } | { ok: false; error: string };

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return Response.json(
      {
        ok: false,
        error: "Ingresá un teléfono válido.",
      } satisfies LookupResult,
      { status: 400 },
    );
  }

  const parsed = lookupSchema.safeParse(input);
  if (!parsed.success) {
    return Response.json(
      {
        ok: false,
        error: "Ingresá un teléfono válido.",
      } satisfies LookupResult,
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_order_public", {
    p_order_id: parsed.data.id,
    p_phone: parsed.data.phone.trim(),
  });
  if (error)
    return Response.json({
      ok: false,
      error: "No pudimos consultar el pedido. Intentá nuevamente.",
    } satisfies LookupResult);
  if (!data)
    return Response.json({
      ok: false,
      error: "No encontramos un pedido con esos datos.",
    } satisfies LookupResult);

  const cookieStore = await cookies();
  cookieStore.set(
    "han_last_order",
    JSON.stringify({ id: parsed.data.id, phone: parsed.data.phone.trim() }),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 300,
      path: "/",
    },
  );
  return Response.json({ ok: true } satisfies LookupResult);
}
