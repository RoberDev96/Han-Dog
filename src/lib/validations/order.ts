import { z } from "zod";
import { checkoutSchema } from "@/lib/validations/checkout";

export const submitOrderSchema = checkoutSchema.extend({
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().min(1).max(50),
        selectedOptionIds: z.array(z.string().uuid()).max(30),
        notes: z.string().max(300).optional(),
      }),
    )
    .min(1)
    .max(50),
});

export type SubmitOrderInput = z.infer<typeof submitOrderSchema>;

export const publicOrderSchema = z.object({
  order: z.object({
    id: z.string().uuid(),
    order_day: z.string(),
    daily_number: z.number(),
    customer_name: z.string(),
    customer_phone: z.string(),
    status: z.enum([
      "pending",
      "confirmed",
      "preparing",
      "ready",
      "delivered",
      "cancelled",
    ]),
    payment_method: z.enum(["cash", "transfer"]),
    subtotal: z.number(),
    total: z.number(),
    notes: z.string().nullable(),
    created_at: z.string(),
  }),
  items: z.array(
    z
      .object({
        product_name: z.string(),
        unit_price: z.number(),
        quantity: z.number(),
        options: z.array(z.object({ name: z.string() }).passthrough()),
        notes: z.string().nullable(),
      })
      .passthrough(),
  ),
});
