"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminActionClient } from "@/lib/supabase/admin-actions";
import { slugify } from "@/lib/utils";
import { categorySchema } from "@/lib/validations/category";

export async function saveCategory(input: unknown) {
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error:
        parsed.error.issues[0]?.message ?? "Revisá los datos de la categoría.",
    };
  }

  const slug = slugify(parsed.data.name);
  if (!slug) {
    return { ok: false as const, error: "El nombre no genera un slug válido." };
  }

  const access = await getAdminActionClient();
  if (!access.ok) return access;

  const { data, error } = await access.supabase.rpc("save_category", {
    payload: {
      ...(parsed.data.id ? { id: parsed.data.id } : {}),
      name: parsed.data.name,
      slug,
      sortOrder: parsed.data.sortOrder,
      isActive: parsed.data.isActive,
    },
  });
  if (error) {
    console.error("Could not save category:", error);
    return {
      ok: false as const,
      error:
        error.code === "23505"
          ? "Ya existe una categoría con un nombre equivalente."
          : "No pudimos guardar la categoría.",
    };
  }

  revalidatePath("/");
  revalidatePath("/dashboard/categorias");
  revalidatePath("/dashboard/productos");
  return { ok: true as const, id: data };
}

export async function deactivateCategory(categoryId: string) {
  const parsedId = z.string().uuid().safeParse(categoryId);
  if (!parsedId.success) {
    return {
      ok: false as const,
      error: "La categoría seleccionada no es válida.",
    };
  }

  const access = await getAdminActionClient();
  if (!access.ok) return access;

  const { data, error } = await access.supabase.rpc("deactivate_category", {
    p_category_id: parsedId.data,
  });
  if (error || !data) {
    if (error) console.error("Could not deactivate category:", error);
    return { ok: false as const, error: "No pudimos desactivar la categoría." };
  }

  revalidatePath("/");
  revalidatePath("/dashboard/categorias");
  revalidatePath("/dashboard/productos");
  return { ok: true as const };
}
