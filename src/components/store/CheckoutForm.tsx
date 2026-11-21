"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  checkoutSchema,
  type CheckoutValues,
} from "@/lib/validations/checkout";
import { submitOrder } from "@/app/(store)/checkout/actions";
import { useCart } from "@/stores/cart";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/utils";

export function CheckoutForm({
  transferAlias,
  paymentCash,
  paymentTransfer,
}: {
  transferAlias: string;
  paymentCash: boolean;
  paymentTransfer: boolean;
}) {
  const router = useRouter();
  const items = useCart((state) => state.items);
  const clear = useCart((state) => state.clear);
  const [actionError, setActionError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { paymentMethod: paymentCash ? "cash" : "transfer" },
  });
  const paymentMethod = useWatch({ control, name: "paymentMethod" });

  async function submit(values: CheckoutValues) {
    setActionError(null);
    const result = await submitOrder({
      ...values,
      items: items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        selectedOptionIds: item.selectedOptions.map((option) => option.itemId),
        notes: item.notes,
      })),
    });

    if (!result.ok) {
      setActionError(result.error);
      return;
    }

    clear();
    router.push(`/pedido/${result.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4">
      <Field label="Nombre" error={errors.customerName?.message}>
        <Input
          {...register("customerName")}
          placeholder="Tu nombre"
          autoComplete="name"
        />
      </Field>
      <Field label="Teléfono" error={errors.customerPhone?.message}>
        <Input
          {...register("customerPhone")}
          placeholder="11 1234-5678"
          autoComplete="tel"
          inputMode="tel"
        />
      </Field>
      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-extrabold">Método de pago</legend>
        {paymentCash && (
          <label className="flex items-center gap-2 rounded-xl border border-[var(--line)] p-3">
            <input type="radio" value="cash" {...register("paymentMethod")} />
            Efectivo
          </label>
        )}
        {paymentTransfer && (
          <label className="flex items-center gap-2 rounded-xl border border-[var(--line)] p-3">
            <input
              type="radio"
              value="transfer"
              {...register("paymentMethod")}
            />
            Transferencia
          </label>
        )}
        {!paymentCash && !paymentTransfer && (
          <p className="text-sm text-[var(--red)]">
            La tienda no tiene métodos de pago disponibles.
          </p>
        )}
        {errors.paymentMethod && (
          <p className="text-xs font-bold text-[var(--red)]">
            {errors.paymentMethod.message}
          </p>
        )}
      </fieldset>
      {paymentMethod === "transfer" && transferAlias && (
        <p className="rounded-xl bg-[var(--yel)]/30 p-3 text-sm">
          Alias para transferir: <strong>{transferAlias}</strong>
        </p>
      )}
      <Field label="Notas" error={errors.notes?.message}>
        <Textarea
          {...register("notes")}
          placeholder="Aclaraciones opcionales"
        />
      </Field>
      {actionError && (
        <p
          role="alert"
          className="rounded-xl bg-[var(--red)]/10 p-3 text-sm font-bold text-[var(--red)]"
        >
          {actionError}
        </p>
      )}
      <Button
        type="submit"
        className="w-full"
        disabled={isSubmitting || (!paymentCash && !paymentTransfer)}
      >
        {isSubmitting
          ? "Confirmando..."
          : `Confirmar pedido · ${formatCurrency(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0))}`}
      </Button>
    </form>
  );
}
