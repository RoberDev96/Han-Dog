"use client";

import Image from "next/image";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productSchema } from "@/lib/validations/product";
import {
  productFormSchema,
  type ProductFormValues,
} from "@/lib/validations/product-form";
import {
  saveProduct,
  uploadProductImage,
} from "@/app/dashboard/productos/actions";
import type { Category, Product } from "@/types";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { Button } from "@/components/ui/Button";
import { ProductOptionGroups } from "@/components/dashboard/ProductOptionGroups";

type Props = {
  product?: Product;
  categories: Category[];
};

export function ProductForm({ product, categories }: Props) {
  const [message, setMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: product
      ? {
          name: product.name,
          id: product.id,
          description: product.description ?? "",
          price: product.price,
          categoryId: product.categoryId,
          imageUrl: product.imageUrl ?? "",
          isActive: product.isActive,
          isFeatured: product.isFeatured,
          optionGroups: product.optionGroups.map((group) => ({
            name: group.name,
            selectionType: group.selectionType,
            isRequired: group.isRequired,
            minSelections: group.minSelections,
            maxSelections: group.maxSelections,
            items: group.items.map((item) => ({
              name: item.name,
              priceDelta: item.priceDelta,
            })),
          })),
          imageFile: undefined,
        }
      : {
          name: "",
          id: undefined,
          description: "",
          price: 0,
          categoryId: categories[0]?.id ?? "",
          imageUrl: "",
          isActive: true,
          isFeatured: false,
          optionGroups: [],
          imageFile: undefined,
        },
  });
  const imageUrl = useWatch({ control, name: "imageUrl" });

  async function submit(values: ProductFormValues) {
    setMessage(null);
    const productValues = productSchema.parse(values);
    const result = await saveProduct({ ...productValues, id: values.id });
    if (!result.ok) {
      setMessage({ type: "error", text: result.error });
      return;
    }

    setValue("id", result.id);
    setMessage({
      type: "success",
      text: result.warning ?? "Producto guardado correctamente.",
    });
  }

  async function uploadImage(file: File | undefined) {
    if (!file) return;
    setMessage(null);
    setIsUploading(true);
    try {
      const result = await uploadProductImage(file);
      if (!result.ok) {
        setMessage({ type: "error", text: result.error });
        return;
      }

      setValue("imageUrl", result.url, {
        shouldDirty: true,
        shouldValidate: true,
      });
      setMessage({ type: "success", text: "Imagen subida correctamente." });
    } catch (error) {
      console.error("Could not upload product image:", error);
      setMessage({ type: "error", text: "No pudimos subir la imagen." });
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="grid gap-4 lg:grid-cols-2">
      <input type="hidden" {...register("id")} />
      <Field label="Nombre" error={errors.name?.message}>
        <Input {...register("name")} />
      </Field>
      <Field label="Categoría" error={errors.categoryId?.message}>
        <Select {...register("categoryId")}>
          <option value="" disabled>
            Seleccioná una categoría
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Precio" error={errors.price?.message}>
        <Input
          type="number"
          min="0.01"
          step="0.01"
          {...register("price", { valueAsNumber: true })}
        />
      </Field>
      <Field label="Imagen del producto">
        <Input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={isUploading || isSubmitting}
          {...register("imageFile", {
            setValueAs: (files: FileList | undefined) => files?.[0],
            onChange: (event) => void uploadImage(event.target.files?.[0]),
          })}
        />
        {errors.imageFile?.message && (
          <p role="alert" className="mt-2 text-sm font-bold text-[var(--red)]">
            {errors.imageFile.message}
          </p>
        )}
        <input type="hidden" {...register("imageUrl")} />
        {isUploading && (
          <p role="status" className="mt-2 text-sm text-[var(--mut)]">
            Subiendo imagen…
          </p>
        )}
        {imageUrl && (
          <div className="relative mt-3 h-40 w-40 overflow-hidden rounded-xl border border-[var(--line)]">
            <Image
              src={imageUrl}
              alt="Vista previa del producto"
              fill
              sizes="160px"
              className="object-cover"
            />
          </div>
        )}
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

      <ProductOptionGroups
        control={control}
        register={register}
        setValue={setValue}
        errors={errors}
      />

      {message && (
        <p
          role={message.type === "error" ? "alert" : "status"}
          className={`rounded-xl p-3 text-sm font-bold lg:col-span-2 ${message.type === "error" ? "bg-[var(--red)]/10 text-[var(--red)]" : "bg-green-100 text-green-800"}`}
        >
          {message.text}
        </p>
      )}
      <div className="flex justify-end gap-2 lg:col-span-2">
        <Button
          type="submit"
          disabled={isSubmitting || isUploading || categories.length === 0}
        >
          {isSubmitting ? "Guardando…" : "Guardar producto"}
        </Button>
      </div>
    </form>
  );
}
