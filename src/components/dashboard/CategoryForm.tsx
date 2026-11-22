"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { saveCategory } from "@/app/dashboard/categorias/actions";
import type { Category } from "@/types";
import {
  categorySchema,
  type CategoryValues,
} from "@/lib/validations/category";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { Button } from "@/components/ui/Button";

export function CategoryForm({ category }: { category?: Category }) {
  const [message, setMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [savedCategoryId, setSavedCategoryId] = useState(category?.id);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: category
      ? {
          name: category.name,
          sortOrder: category.sortOrder,
          isActive: category.isActive,
        }
      : { name: "", sortOrder: 1, isActive: true },
  });

  async function submit(values: CategoryValues) {
    setMessage(null);
    const result = await saveCategory({ ...values, id: savedCategoryId });
    if (!result.ok) {
      setMessage({ type: "error", text: result.error });
      return;
    }
    setSavedCategoryId(result.id);
    setMessage({ type: "success", text: "Categoría guardada correctamente." });
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="grid gap-4">
      <Field label="Nombre" error={errors.name?.message}>
        <Input {...register("name")} placeholder="Ej. Perros calientes" />
      </Field>
      <p className="text-sm text-[var(--mut)]">
        El slug se genera automáticamente a partir del nombre.
      </p>
      <Field label="Orden" error={errors.sortOrder?.message}>
        <Input
          type="number"
          min="0"
          {...register("sortOrder", { valueAsNumber: true })}
        />
      </Field>
      <label className="flex items-center gap-3">
        <Switch {...register("isActive")} />
        Categoría activa
      </label>
      {message && (
        <p
          role={message.type === "error" ? "alert" : "status"}
          className={`rounded-xl p-3 text-sm font-bold ${message.type === "error" ? "bg-[var(--red)]/10 text-[var(--red)]" : "bg-green-100 text-green-800"}`}
        >
          {message.text}
        </p>
      )}
      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : "Guardar categoría"}
        </Button>
      </div>
    </form>
  );
}
