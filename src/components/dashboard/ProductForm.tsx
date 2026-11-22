"use client";

import Image from "next/image";
import { useState } from "react";
import {
  useFieldArray,
  useForm,
  useWatch,
  type Control,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productSchema, type ProductValues } from "@/lib/validations/product";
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

type Props = {
  product?: Product;
  categories: Category[];
};

const emptyGroup = {
  name: "",
  selectionType: "multiple" as const,
  isRequired: false,
  minSelections: 0,
  maxSelections: 3,
  items: [],
};

export function ProductForm({ product, categories }: Props) {
  const [message, setMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [savedProductId, setSavedProductId] = useState(product?.id);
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
  const optionGroups = useFieldArray({ control, name: "optionGroups" });
  const imageUrl = useWatch({ control, name: "imageUrl" });

  async function submit(values: ProductFormValues) {
    setMessage(null);
    const productValues = productSchema.parse(values);
    const result = await saveProduct({ ...productValues, id: savedProductId });
    if (!result.ok) {
      setMessage({ type: "error", text: result.error });
      return;
    }

    setSavedProductId(result.id);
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

      <section className="grid gap-4 lg:col-span-2">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl">Grupos de opciones</h2>
          <Button
            type="button"
            variant="secondary"
            onClick={() => optionGroups.append({ ...emptyGroup })}
          >
            Agregar grupo
          </Button>
        </div>
        {optionGroups.fields.map((group, index) => (
          <div key={group.id} className="grid gap-1">
            <OptionGroupFields
              control={control}
              register={register}
              setValue={setValue}
              index={index}
              onRemove={() => optionGroups.remove(index)}
            />
            {errors.optionGroups?.[index]?.name?.message && (
              <p role="alert" className="text-xs font-bold text-[var(--red)]">
                {errors.optionGroups?.[index]?.name?.message}
              </p>
            )}
            {errors.optionGroups?.[index]?.minSelections?.message && (
              <p role="alert" className="text-xs font-bold text-[var(--red)]">
                {errors.optionGroups?.[index]?.minSelections?.message}
              </p>
            )}
            {errors.optionGroups?.[index]?.maxSelections?.message && (
              <p role="alert" className="text-xs font-bold text-[var(--red)]">
                {errors.optionGroups?.[index]?.maxSelections?.message}
              </p>
            )}
            {errors.optionGroups?.[index]?.items && (
              <p role="alert" className="text-xs font-bold text-[var(--red)]">
                Revisá los nombres y precios de las opciones.
              </p>
            )}
          </div>
        ))}
        {errors.optionGroups?.message && (
          <p role="alert" className="text-sm font-bold text-[var(--red)]">
            {errors.optionGroups.message}
          </p>
        )}
      </section>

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

function OptionGroupFields({
  control,
  register,
  setValue,
  index,
  onRemove,
}: {
  control: Control<ProductValues>;
  register: UseFormRegister<ProductValues>;
  setValue: UseFormSetValue<ProductValues>;
  index: number;
  onRemove: () => void;
}) {
  const items = useFieldArray({
    control,
    name: `optionGroups.${index}.items`,
  });

  return (
    <fieldset className="grid gap-3 rounded-2xl border border-[var(--line)] p-4">
      <div className="flex items-center justify-between gap-3">
        <legend className="font-extrabold">Grupo {index + 1}</legend>
        <Button type="button" variant="danger" onClick={onRemove}>
          Quitar grupo
        </Button>
      </div>
      <Field label="Nombre del grupo">
        <Input
          {...register(`optionGroups.${index}.name`)}
          placeholder="Ej. Salsas"
        />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Tipo de selección">
          <Select
            {...register(`optionGroups.${index}.selectionType`, {
              onChange: (event) => {
                if (event.target.value === "single") {
                  setValue(`optionGroups.${index}.maxSelections`, 1, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                }
              },
            })}
          >
            <option value="single">Una opción</option>
            <option value="multiple">Múltiples opciones</option>
          </Select>
        </Field>
        <label className="flex items-center gap-3">
          <Switch {...register(`optionGroups.${index}.isRequired`)} />
          Obligatorio
        </label>
        <Field label="Mínimo de selecciones">
          <Input
            type="number"
            min="0"
            max="30"
            {...register(`optionGroups.${index}.minSelections`, {
              valueAsNumber: true,
            })}
          />
        </Field>
        <Field label="Máximo de selecciones">
          <Input
            type="number"
            min="1"
            max="30"
            {...register(`optionGroups.${index}.maxSelections`, {
              valueAsNumber: true,
            })}
          />
        </Field>
      </div>
      <div className="grid gap-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-extrabold">Opciones</h3>
          <Button
            type="button"
            variant="secondary"
            onClick={() => items.append({ name: "", priceDelta: 0 })}
          >
            Agregar opción
          </Button>
        </div>
        {items.fields.map((item, itemIndex) => (
          <div
            key={item.id}
            className="grid items-end gap-2 sm:grid-cols-[1fr_180px_auto]"
          >
            <Field label={`Opción ${itemIndex + 1}`}>
              <Input
                {...register(`optionGroups.${index}.items.${itemIndex}.name`)}
                placeholder="Ej. Cheddar"
              />
            </Field>
            <Field label="Adicional">
              <Input
                type="number"
                min="0"
                step="0.01"
                {...register(
                  `optionGroups.${index}.items.${itemIndex}.priceDelta`,
                  { valueAsNumber: true },
                )}
              />
            </Field>
            <Button
              type="button"
              variant="danger"
              onClick={() => items.remove(itemIndex)}
            >
              Quitar
            </Button>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
