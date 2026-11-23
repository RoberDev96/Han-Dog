"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import {
  phoneLookupSchema,
  type PhoneLookupValues,
} from "@/lib/validations/phone-lookup";

type LookupResult = { ok: true } | { ok: false; error: string };

export function PhoneLookupForm({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [cooldown, setCooldown] = useState(0);
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<PhoneLookupValues>({
    resolver: zodResolver(phoneLookupSchema),
    defaultValues: { phone: "" },
  });

  useEffect(() => {
    if (cooldown === 0) return;
    const timer = window.setTimeout(
      () => setCooldown((value) => value - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function submit({ phone }: PhoneLookupValues) {
    if (cooldown > 0) return;
    clearErrors("phone");
    try {
      const response = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, phone }),
      });
      if (!response.ok) {
        let errorMessage =
          "No pudimos consultar el pedido. Intentá nuevamente.";
        try {
          const failure = (await response.json()) as LookupResult;
          if (!failure.ok) errorMessage = failure.error;
        } catch {
          // Keep the generic message when the server did not return JSON.
        }
        setError("phone", {
          message: errorMessage,
        });
        setCooldown(3);
        return;
      }
      const result = (await response.json()) as LookupResult;
      if (!result.ok) {
        setError("phone", { message: result.error });
        setCooldown(3);
        return;
      }
      router.refresh();
    } catch (error) {
      console.error("Could not look up public order:", error);
      setError("phone", {
        message: "No pudimos consultar el pedido. Intentá nuevamente.",
      });
      setCooldown(3);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className="mt-8 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4 text-left"
    >
      <h2 className="font-display">Consultá tu pedido</h2>
      <p className="my-2 text-sm text-[var(--mut)]">
        Ingresá el teléfono que usaste al pedir.
      </p>
      <Field label="Teléfono" error={errors.phone?.message}>
        <Input
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          {...register("phone")}
        />
      </Field>
      <Button className="mt-4 w-full" disabled={isSubmitting || cooldown > 0}>
        {isSubmitting
          ? "Buscando..."
          : cooldown > 0
            ? `Esperá ${cooldown} s`
            : "Ver pedido"}
      </Button>
    </form>
  );
}
