import { z } from "zod";
import { productSchema } from "@/lib/validations/product";

const productImageFileSchema = z
  .custom<File>(
    (value) => typeof File !== "undefined" && value instanceof File,
    "Seleccioná un archivo de imagen válido",
  )
  .optional()
  .refine(
    (file) =>
      !file ||
      (file.size > 0 &&
        file.size <= 5 * 1024 * 1024 &&
        ["image/jpeg", "image/png", "image/webp"].includes(file.type)),
    "Usá una imagen JPG, PNG o WebP de hasta 5 MB",
  );

export const productFormSchema = productSchema.extend({
  id: z.string().uuid().optional(),
  imageFile: productImageFileSchema,
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
