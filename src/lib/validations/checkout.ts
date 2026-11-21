import { z } from "zod";

export const checkoutSchema = z.object({
  customerName: z.string().min(2, "Ingresá tu nombre"),
  customerPhone: z
    .string()
    .regex(
      /^(?:(?:\+?54)?[\s-]?)?(?:\d[\s-]?){8,12}\d$/,
      "Ingresá un teléfono válido",
    ),
  paymentMethod: z.enum(["cash", "transfer"], {
    error: "Seleccioná un método de pago",
  }),
  notes: z.string().max(300, "Máximo 300 caracteres").optional(),
});

export type CheckoutValues = z.infer<typeof checkoutSchema>;
