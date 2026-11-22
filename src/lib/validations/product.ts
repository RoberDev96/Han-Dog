import { z } from "zod";

const optionItemSchema = z.object({
  name: z.string().trim().min(1, "El nombre del extra es obligatorio").max(80),
  priceDelta: z
    .number()
    .min(0, "El precio no puede ser negativo")
    .max(99999999),
});

const optionGroupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "El nombre del grupo es obligatorio")
      .max(80),
    selectionType: z.enum(["single", "multiple"]),
    isRequired: z.boolean(),
    minSelections: z.number().int().min(0).max(30),
    maxSelections: z.number().int().min(1).max(30),
    items: z.array(optionItemSchema).max(30),
  })
  .refine((group) => group.minSelections <= group.maxSelections, {
    message: "El mínimo no puede superar el máximo",
    path: ["minSelections"],
  })
  .refine(
    (group) => group.selectionType !== "single" || group.maxSelections === 1,
    {
      message: "Un grupo de selección única permite un máximo de 1",
      path: ["maxSelections"],
    },
  );

export const productSchema = z.object({
  name: z.string().trim().min(2, "El nombre es obligatorio").max(120),
  description: z.string().trim().max(1000).optional(),
  price: z.number().positive("Debe ser mayor a 0").max(99999999),
  categoryId: z.string().uuid("Seleccioná una categoría válida"),
  imageUrl: z.union([z.string().url(), z.literal("")]).optional(),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  optionGroups: z.array(optionGroupSchema).max(20),
});
export type ProductValues = z.infer<typeof productSchema>;
