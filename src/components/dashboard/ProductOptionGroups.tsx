import {
  useFieldArray,
  type Control,
  type FieldErrors,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import type { ProductFormValues } from "@/lib/validations/product-form";

const emptyGroup = {
  name: "",
  selectionType: "multiple" as const,
  isRequired: false,
  minSelections: 0,
  maxSelections: 3,
  items: [],
};

export function ProductOptionGroups({
  control,
  register,
  setValue,
  errors,
}: {
  control: Control<ProductFormValues>;
  register: UseFormRegister<ProductFormValues>;
  setValue: UseFormSetValue<ProductFormValues>;
  errors: FieldErrors<ProductFormValues>;
}) {
  const groups = useFieldArray({ control, name: "optionGroups" });

  return (
    <section className="grid gap-4 lg:col-span-2">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl">Grupos de opciones</h2>
        <Button
          type="button"
          variant="secondary"
          onClick={() => groups.append({ ...emptyGroup })}
        >
          Agregar grupo
        </Button>
      </div>
      {groups.fields.map((group, index) => (
        <div key={group.id} className="grid gap-1">
          <OptionGroupFields
            control={control}
            register={register}
            setValue={setValue}
            index={index}
            onRemove={() => groups.remove(index)}
          />
          {errors.optionGroups?.[index]?.name?.message && (
            <p role="alert" className="text-xs font-bold text-[var(--red)]">
              {errors.optionGroups[index].name?.message}
            </p>
          )}
          {errors.optionGroups?.[index]?.minSelections?.message && (
            <p role="alert" className="text-xs font-bold text-[var(--red)]">
              {errors.optionGroups[index].minSelections?.message}
            </p>
          )}
          {errors.optionGroups?.[index]?.maxSelections?.message && (
            <p role="alert" className="text-xs font-bold text-[var(--red)]">
              {errors.optionGroups[index].maxSelections?.message}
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
  );
}

function OptionGroupFields({
  control,
  register,
  setValue,
  index,
  onRemove,
}: {
  control: Control<ProductFormValues>;
  register: UseFormRegister<ProductFormValues>;
  setValue: UseFormSetValue<ProductFormValues>;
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
