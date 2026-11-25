import { z } from "zod";

export const pickupOptions = [
  { value: "asap", label: "Lo antes posible" },
  { value: "15", label: "En 15 min" },
  { value: "30", label: "En 30 min" },
  { value: "45", label: "En 45 min" },
] as const;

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
  pickupTime: z.enum(["asap", "15", "30", "45"], {
    error: "Elegí cuándo retirás",
  }),
  notes: z.string().max(300, "Máximo 300 caracteres").optional(),
});

export type CheckoutValues = z.infer<typeof checkoutSchema>;
