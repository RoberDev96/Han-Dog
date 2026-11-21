"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { productSchema, type ProductValues } from "@/lib/validations/product";
import type { Category, Product } from "@/types";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { Button } from "@/components/ui/Button";

export function ProductForm({
  product,
  categories,
}: {
  product?: Product;
  categories: Category[];
}) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductValues>({
    resolver: zodResolver(productSchema),
    defaultValues: product
      ? {
          name: product.name,
          description: product.description,
          price: product.price,
          categoryId: product.categoryId,
          imageUrl: product.imageUrl,
          isActive: product.isActive,
          isFeatured: product.isFeatured,
        }
      : {
          name: "",
          description: "",
          price: 0,
          categoryId: "clasicos",
          imageUrl: "",
          isActive: true,
          isFeatured: false,
        },
  });
  return (
    <form
      onSubmit={handleSubmit(() => router.push("/dashboard/productos"))}
      className="grid gap-4 lg:grid-cols-2"
    >
      <Field label="Nombre" error={errors.name?.message}>
        <Input {...register("name")} />
      </Field>
      <Field label="Categoría" error={errors.categoryId?.message}>
        <Select {...register("categoryId")}>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
      </Field>{" "}
      <Field label="Precio" error={errors.price?.message}>
        <Input type="number" {...register("price", { valueAsNumber: true })} />
      </Field>
      <Field label="Imagen URL" error={errors.imageUrl?.message}>
        <Input {...register("imageUrl")} placeholder="https://..." />
      </Field>
      <div className="lg:col-span-2">
        <Field label="Descripción" error={errors.description?.message}>
          <Textarea {...register("description")} />
        </Field>
      </div>
      <label className="flex items-center gap-3">
        <Switch {...register("isActive")} />
        Producto activo
      </label>
      <label className="flex items-center gap-3">
        <Switch {...register("isFeatured")} />
        Destacado
      </label>
      <div className="lg:col-span-2 flex justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.push("/dashboard/productos")}
        >
          Cancelar
        </Button>
        <Button type="submit">Guardar producto</Button>
      </div>
    </form>
  );
}
