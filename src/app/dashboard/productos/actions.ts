"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminActionClient } from "@/lib/supabase/admin-actions";
import { productSchema } from "@/lib/validations/product";

const saveProductSchema = productSchema.extend({
  id: z.string().uuid().optional(),
});

const imageTypes = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;
const maxImageSize = 5 * 1024 * 1024;

export type ProductActionResult =
  { ok: true; id: string } | { ok: false; error: string };

export async function saveProduct(
  input: unknown,
): Promise<ProductActionResult> {
  const parsed = saveProductSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ?? "Revisá los datos del producto.",
    };
  }

  const access = await getAdminActionClient();
  if (!access.ok) return access;

  const { id, ...product } = parsed.data;
  const payload = {
    ...(id ? { id } : {}),
    name: product.name,
    description: product.description ?? "",
    price: product.price,
    categoryId: product.categoryId,
    imageUrl: product.imageUrl ?? "",
    isActive: product.isActive,
    isFeatured: product.isFeatured,
    optionGroups: product.optionGroups,
  };
  const { data, error } = await access.supabase.rpc("save_product", {
    payload,
  });
  if (error) {
    console.error("Could not save product:", error);
    return {
      ok: false,
      error:
        "No pudimos guardar el producto. Revisá los datos e intentá otra vez.",
    };
  }

  revalidatePath("/");
  revalidatePath("/dashboard/productos");
  revalidatePath("/dashboard/categorias");
  return { ok: true, id: data };
}

export async function deactivateProduct(
  productId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsedId = z.string().uuid().safeParse(productId);
  if (!parsedId.success) {
    return { ok: false, error: "El producto seleccionado no es válido." };
  }

  const access = await getAdminActionClient();
  if (!access.ok) return access;

  const { error } = await access.supabase
    .from("products")
    .update({ is_active: false })
    .eq("id", parsedId.data)
    .select("id")
    .single();
  if (error) {
    console.error("Could not deactivate product:", error);
    return { ok: false, error: "No pudimos desactivar el producto." };
  }

  revalidatePath("/");
  revalidatePath("/dashboard/productos");
  return { ok: true };
}

export async function uploadProductImage(
  file: File,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (!(file instanceof File) || file.size === 0 || file.size > maxImageSize) {
    return {
      ok: false,
      error: "La imagen debe pesar hasta 5 MB.",
    };
  }

  const extension = Object.entries(imageTypes).find(
    ([mimeType]) => mimeType === file.type,
  )?.[1];
  if (!extension) {
    return {
      ok: false,
      error: "Usá una imagen JPG, PNG o WebP.",
    };
  }

  const access = await getAdminActionClient();
  if (!access.ok) return access;

  const path = `${randomUUID()}.${extension}`;
  const { error } = await access.supabase.storage
    .from("products")
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });
  if (error) {
    console.error("Could not upload product image:", error);
    return { ok: false, error: "No pudimos subir la imagen." };
  }

  const { data } = access.supabase.storage.from("products").getPublicUrl(path);
  return { ok: true, url: data.publicUrl };
}
