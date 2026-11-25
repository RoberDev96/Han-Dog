"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  checkoutSchema,
  pickupOptions,
  type CheckoutValues,
} from "@/lib/validations/checkout";
import { useCart } from "@/stores/cart";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/utils";

type SubmitOrderResult =
  { ok: true; id: string } | { ok: false; error: string };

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
    defaultValues: {
      paymentMethod: paymentCash ? "cash" : "transfer",
      pickupTime: "asap",
    },
  });
  const paymentMethod = useWatch({ control, name: "paymentMethod" });

  async function submit(values: CheckoutValues) {
    setActionError(null);
    let response: Response;
    try {
      response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            selectedOptionIds: item.selectedOptions.map(
              (option) => option.itemId,
            ),
            notes: item.notes,
          })),
        }),
      });
    } catch {
      setActionError("No pudimos registrar el pedido. Intentá nuevamente.");
      return;
    }

    if (!response.ok) {
      let errorMessage = "No pudimos registrar el pedido. Intentá nuevamente.";
      try {
        const failure = (await response.json()) as SubmitOrderResult;
        if (!failure.ok) errorMessage = failure.error;
      } catch {
        // Keep the generic message when the server did not return JSON.
      }
      setActionError(errorMessage);
      return;
    }

    let result: SubmitOrderResult;
    try {
      result = (await response.json()) as SubmitOrderResult;
    } catch {
      setActionError("No pudimos registrar el pedido. Intentá nuevamente.");
      return;
    }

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
      <Field label="Retiro" error={errors.pickupTime?.message}>
        <Select {...register("pickupTime")}>
          {pickupOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </Field>
      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-extrabold">Método de pago</legend>
        {paymentCash && (
          <label className="flex items-center gap-2 rounded-xl border border-(--line) p-3">
            <input type="radio" value="cash" {...register("paymentMethod")} />
            Efectivo
          </label>
        )}
        {paymentTransfer && (
          <label className="flex items-center gap-2 rounded-xl border border-(--line) p-3">
            <input
              type="radio"
              value="transfer"
              {...register("paymentMethod")}
            />
            Transferencia
          </label>
        )}
        {!paymentCash && !paymentTransfer && (
          <p className="text-sm text-(--red)">
            La tienda no tiene métodos de pago disponibles.
          </p>
        )}
        {errors.paymentMethod && (
          <p className="text-xs font-bold text-(--red)">
            {errors.paymentMethod.message}
          </p>
        )}
      </fieldset>
      {paymentMethod === "transfer" && transferAlias && (
        <p className="rounded-xl bg-(--yel)/30 p-3 text-sm">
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
          className="rounded-xl bg-(--red)/10 p-3 text-sm font-bold text-(--red)"
        >
          {actionError}
        </p>
      )}
      <p className="text-center text-sm font-bold text-[var(--mut)]">
        Te avisaremos cuando tu pedido esté listo para retirar.
      </p>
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
