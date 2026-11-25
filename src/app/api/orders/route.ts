import { cookies } from "next/headers";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { submitOrderSchema } from "@/lib/validations/order";
import { pickupOptions } from "@/lib/validations/checkout";
import type { Json } from "@/types/database";

const createdOrderSchema = z.object({
  id: z.string().uuid(),
  dailyNumber: z.number().int().positive(),
  orderDay: z.string(),
  phone: z.string(),
});

type SubmitOrderResult =
  { ok: true; id: string } | { ok: false; error: string };

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return Response.json(
      {
        ok: false,
        error: "Revisá los datos del pedido.",
      } satisfies SubmitOrderResult,
      { status: 400 },
    );
  }

  const parsed = submitOrderSchema.safeParse(input);
  if (!parsed.success) {
    return Response.json(
      {
        ok: false,
        error:
          parsed.error.issues[0]?.message ?? "Revisá los datos del pedido.",
      } satisfies SubmitOrderResult,
      { status: 400 },
    );
  }

  const orderInput = parsed.data;
  if (!process.env.SUPABASE_SECRET_KEY) {
    return Response.json({
      ok: false,
      error:
        "Falta configurar SUPABASE_SECRET_KEY. Reiniciá el servidor después de agregarla.",
    } satisfies SubmitOrderResult);
  }

  const admin = createAdminClient();
  const { data: settings, error: settingsError } = await admin
    .from("store_settings")
    .select("is_open, payment_cash, payment_transfer")
    .eq("id", 1)
    .single();
  if (settingsError) {
    console.error(
      "Could not validate store settings for checkout:",
      settingsError,
    );
    return Response.json({
      ok: false,
      error: "No pudimos validar la disponibilidad de la tienda.",
    } satisfies SubmitOrderResult);
  }
  if (!settings.is_open)
    return Response.json({
      ok: false,
      error: "La tienda está cerrada y no puede recibir pedidos.",
    } satisfies SubmitOrderResult);
  if (
    (orderInput.paymentMethod === "cash" && !settings.payment_cash) ||
    (orderInput.paymentMethod === "transfer" && !settings.payment_transfer)
  ) {
    return Response.json({
      ok: false,
      error: "Ese método de pago no está disponible. Actualizá el checkout.",
    } satisfies SubmitOrderResult);
  }

  const productIds = [
    ...new Set(orderInput.items.map((item) => item.productId)),
  ];
  const { data: products, error: productsError } = await admin
    .from("products")
    .select(
      "id, name, price, is_active, option_groups(id, name, selection_type, is_active, is_required, min_selections, max_selections, option_items(id, name, price_delta, is_active))",
    )
    .in("id", productIds);
  if (productsError) {
    console.error("Could not validate products for checkout:", productsError);
    return Response.json({
      ok: false,
      error: "No pudimos validar los productos. Intentá nuevamente.",
    } satisfies SubmitOrderResult);
  }

  const productById = new Map(
    (products ?? []).map((product) => [product.id, product]),
  );
  const orderItems: Json[] = [];
  let subtotal = 0;

  for (const item of orderInput.items) {
    const product = productById.get(item.productId);
    if (!product || !product.is_active) {
      return Response.json({
        ok: false,
        error: "Uno de los productos ya no está disponible. Actualizá el menú.",
      } satisfies SubmitOrderResult);
    }

    const selectedIds = new Set(item.selectedOptionIds);
    if (selectedIds.size !== item.selectedOptionIds.length) {
      return Response.json({
        ok: false,
        error: "Hay opciones repetidas en el pedido.",
      } satisfies SubmitOrderResult);
    }

    const activeGroups = product.option_groups.filter(
      (group) => group.is_active,
    );
    const selectedOptionItems = activeGroups.flatMap((group) =>
      group.option_items
        .filter((option) => option.is_active && selectedIds.has(option.id))
        .map((option) => ({
          groupId: group.id,
          groupName: group.name,
          itemId: option.id,
          name: option.name,
          priceDelta: option.price_delta,
        })),
    );
    if (selectedOptionItems.length !== selectedIds.size) {
      return Response.json({
        ok: false,
        error: "Una de las opciones seleccionadas ya no está disponible.",
      } satisfies SubmitOrderResult);
    }

    for (const group of activeGroups) {
      const selectedCount = selectedOptionItems.filter(
        (option) => option.groupId === group.id,
      ).length;
      const minimum = group.is_required
        ? Math.max(group.min_selections, 1)
        : group.min_selections;
      if (selectedCount < minimum || selectedCount > group.max_selections) {
        return Response.json({
          ok: false,
          error: `Revisá las opciones de ${group.name}.`,
        } satisfies SubmitOrderResult);
      }
      if (group.selection_type === "single" && selectedCount > 1) {
        return Response.json({
          ok: false,
          error: `Elegí una sola opción de ${group.name}.`,
        } satisfies SubmitOrderResult);
      }
    }

    const unitPrice =
      product.price +
      selectedOptionItems.reduce((sum, option) => sum + option.priceDelta, 0);
    subtotal += unitPrice * item.quantity;
    orderItems.push({
      productId: product.id,
      productName: product.name,
      unitPrice,
      quantity: item.quantity,
      options: selectedOptionItems.map((option) => ({
        groupId: option.groupId,
        groupName: option.groupName,
        itemId: option.itemId,
        name: option.name,
        priceDelta: option.priceDelta,
      })),
      notes: item.notes ?? "",
    });
  }

  const pickupLabel =
    pickupOptions.find((option) => option.value === orderInput.pickupTime)
      ?.label ?? "Lo antes posible";
  const orderNotes = [`Retiro: ${pickupLabel}`, orderInput.notes?.trim()]
    .filter(Boolean)
    .join(" · ");

  const { data, error } = await admin.rpc("create_order", {
    payload: {
      customerName: orderInput.customerName.trim(),
      customerPhone: orderInput.customerPhone.trim(),
      paymentMethod: orderInput.paymentMethod,
      notes: orderNotes,
      subtotal,
      total: subtotal,
      items: orderItems,
      time: orderInput.pickupTime === "asap" ? null : orderInput.pickupTime,
    },
  });
  if (error) {
    console.error("Could not create checkout order:", error);
    return Response.json({
      ok: false,
      error: "No pudimos registrar el pedido. Tu carrito sigue intacto.",
    } satisfies SubmitOrderResult);
  }

  const createdOrder = createdOrderSchema.safeParse(data);
  if (!createdOrder.success) {
    return Response.json({
      ok: false,
      error:
        "El pedido se creó, pero no pudimos recuperar la confirmación. Contactanos con tu teléfono.",
    } satisfies SubmitOrderResult);
  }

  const cookieStore = await cookies();
  cookieStore.set(
    "han_last_order",
    JSON.stringify({
      id: createdOrder.data.id,
      phone: createdOrder.data.phone,
    }),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 300,
      path: "/",
    },
  );
  return Response.json({
    ok: true,
    id: createdOrder.data.id,
  } satisfies SubmitOrderResult);
}
