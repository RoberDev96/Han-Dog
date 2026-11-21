"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { Button } from "@/components/ui/Button";
import {
  categorySchema,
  type CategoryValues,
} from "@/lib/validations/category";
import { categories as initialCategories } from "@/lib/mock-data";

export default function CategoriesPage() {
  const [categories, setCategories] = useState(initialCategories);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      slug: "",
      sortOrder: categories.length + 1,
      isActive: true,
    },
  });
  function add(values: CategoryValues) {
    setCategories((current) => [
      ...current,
      { id: `cat-${Date.now()}`, ...values },
    ]);
    reset({
      name: "",
      slug: "",
      sortOrder: categories.length + 2,
      isActive: true,
    });
  }
  return (
    <>
      <Topbar title="Categorías" />
      <main className="grid gap-4 p-4 md:p-6 lg:grid-cols-[1fr_320px]">
        <Card className="overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="text-[var(--mut)]">
              <tr>
                <th className="px-4 py-3">Nombre</th>
                <th>Slug</th>
                <th>Orden</th>
                <th>Activa</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id} className="border-t border-[var(--line)]">
                  <td className="px-4 py-3 font-bold">{category.name}</td>
                  <td>{category.slug}</td>
                  <td>{category.sortOrder}</td>
                  <td>
                    <Badge
                      className={category.isActive ? "" : "bg-[var(--line)]"}
                    >
                      {category.isActive ? "Sí" : "No"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>{" "}
        <Card className="p-4">
          <h2 className="mb-4 font-display">Nueva categoría</h2>
          <form onSubmit={handleSubmit(add)} className="space-y-3">
            <Field label="Nombre" error={errors.name?.message}>
              <Input {...register("name")} />
            </Field>
            <Field label="Slug" error={errors.slug?.message}>
              <Input {...register("slug")} />
            </Field>
            <Field label="Orden" error={errors.sortOrder?.message}>
              <Input
                type="number"
                {...register("sortOrder", { valueAsNumber: true })}
              />
            </Field>
            <label className="flex items-center gap-3">
              <Switch {...register("isActive")} />
              Activa
            </label>
            <Button type="submit" className="w-full">
              Agregar
            </Button>
          </form>
        </Card>
      </main>
    </>
  );
}
