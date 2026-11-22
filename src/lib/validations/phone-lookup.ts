import { z } from "zod";

export const phoneLookupSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(8, "Ingresá un teléfono válido")
    .max(24, "Ingresá un teléfono válido")
    .regex(/^[+\d\s().-]+$/, "Ingresá un teléfono válido"),
});

export type PhoneLookupValues = z.infer<typeof phoneLookupSchema>;
