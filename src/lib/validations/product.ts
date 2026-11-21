import { z } from "zod";
export const productSchema = z.object({
  name: z.string().min(2, "El nombre es obligatorio"),
  description: z.string().optional(),
  price: z.number().positive("Debe ser mayor a 0"),
  categoryId: z.string().min(1, "Seleccioná una categoría"),
  imageUrl: z.string().optional(),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
});
export type ProductValues = z.infer<typeof productSchema>;
