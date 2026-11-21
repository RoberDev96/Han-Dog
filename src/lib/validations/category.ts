import { z } from "zod";
export const categorySchema = z.object({
  name: z.string().min(2, "El nombre es obligatorio"),
  slug: z
    .string()
    .min(2, "El slug es obligatorio")
    .regex(/^[a-z0-9-]+$/, "Solo minúsculas, números y guiones"),
  sortOrder: z.number().int().min(1),
  isActive: z.boolean(),
});
export type CategoryValues = z.infer<typeof categorySchema>;
