import Link from "next/link";
import { cookies } from "next/headers";
import { z } from "zod";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PhoneLookupForm } from "@/components/store/PhoneLookupForm";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils";
import { publicOrderSchema } from "@/lib/validations/order";
import { orderStatuses } from "@/lib/constants";

export const instant = false;

const orderCookieSchema = z.object({
  id: z.string().uuid(),
  phone: z.string(),
});

export default async function OrderConfirmation({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const validId = z.string().uuid().safeParse(id);
  const cookieStore = await cookies();
  const rawOrderCookie = cookieStore.get("han_last_order")?.value;
  let orderCookie: unknown = null;
  if (rawOrderCookie) {
    try {
      orderCookie = JSON.parse(rawOrderCookie);
    } catch {
      orderCookie = null;
    }
  }
  const cookie = orderCookieSchema.safeParse(orderCookie);

  let order: z.infer<typeof publicOrderSchema> | null = null;
  if (validId.success && cookie.success && cookie.data.id === id) {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("get_order_public", {
      p_order_id: id,
      p_phone: cookie.data.phone,
    });
    if (error)
      throw new Error(`Could not load order confirmation: ${error.message}`);
    const parsedOrder = publicOrderSchema.safeParse(data);
    if (parsedOrder.success) order = parsedOrder.data;
  }

  if (!order) {
    return (
      <main className="px-4 py-10 text-center">
        <h1 className="font-display text-3xl">
          Pedido #{validId.success ? id.slice(0, 8) : "no encontrado"}
        </h1>
        <PhoneLookupForm orderId={id} />
        <Link href="/" className="mt-5 block">
          <Button variant="secondary" className="w-full">
            Volver al menú
          </Button>
        </Link>
      </main>
    );
  }

  const statusLabel =
    orderStatuses.find((status) => status.value === order.order.status)
      ?.label ?? order.order.status;
  const settingsResult =
    order.order.payment_method === "transfer"
      ? await (
          await createClient()
        )
          .from("store_settings")
          .select("payment_transfer_alias")
          .eq("id", 1)
          .single()
      : null;
  if (settingsResult?.error)
    throw new Error(
      `Could not load transfer alias: ${settingsResult.error.message}`,
    );

  return (
    <main className="px-4 py-10 text-center">
      <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[var(--yel)] text-4xl">
        ✓
      </div>
      <p className="mt-5 text-sm font-extrabold text-[var(--mut)]">
        Pedido confirmado
      </p>
      <h1 className="mt-1 font-display text-4xl">
        #{String(order.order.daily_number).padStart(3, "0")}
      </h1>
      <div className="mt-3">
        <Badge>{statusLabel}</Badge>
      </div>
      <section className="mt-8 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5 text-left">
        <h2 className="font-display">Tu pedido</h2>
        <div className="mt-3 space-y-3">
          {order.items.map((item, index) => (
            <div
              key={`${item.product_name}-${index}`}
              className="flex justify-between gap-3 text-sm"
            >
              <span>
                {item.quantity}× {item.product_name}
                {item.options.length > 0 && (
                  <small className="block text-[var(--mut)]">
                    {item.options.map((option) => option.name).join(", ")}
                  </small>
                )}
              </span>
              <strong>{formatCurrency(item.unit_price * item.quantity)}</strong>
            </div>
          ))}
        </div>
        <div className="mt-4 border-t border-[var(--line)] pt-4 text-sm">
          <p>
            <strong>Cliente:</strong> {order.order.customer_name}
          </p>
          <p className="mt-1">
            <strong>Teléfono:</strong> {order.order.customer_phone}
          </p>
          <p className="mt-1">
            <strong>Pago:</strong>{" "}
            {order.order.payment_method === "cash"
              ? "Efectivo al retirar"
              : "Transferencia"}
          </p>
          {settingsResult?.data.payment_transfer_alias && (
            <p className="mt-1">
              <strong>Alias:</strong>{" "}
              {settingsResult.data.payment_transfer_alias}
            </p>
          )}
          {order.order.notes && (
            <p className="mt-1">
              <strong>Notas:</strong> {order.order.notes}
            </p>
          )}
        </div>
        <div className="mt-4 flex justify-between border-t border-[var(--line)] pt-3">
          <strong>Total</strong>
          <strong>{formatCurrency(order.order.total)}</strong>
        </div>
      </section>
      <Link href="/" className="mt-6 block">
        <Button className="w-full">Volver al menú</Button>
      </Link>
    </main>
  );
}
