import { z } from "zod";

export const categorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "El nombre es obligatorio").max(80),
  sortOrder: z.number().int().min(0),
  isActive: z.boolean(),
});
export type CategoryValues = z.infer<typeof categorySchema>;
