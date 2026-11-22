"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { saveSettings } from "@/app/dashboard/ajustes/actions";
import {
  settingsSchema,
  type SettingsValues,
} from "@/lib/validations/settings";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { Button } from "@/components/ui/Button";
import type { StoreSettingsRow } from "@/types";

export function SettingsForm({ settings }: { settings: StoreSettingsRow }) {
  const router = useRouter();
  const [message, setMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      storeName: settings.store_name,
      isOpen: settings.is_open,
      paymentCash: settings.payment_cash,
      paymentTransfer: settings.payment_transfer,
      transferAlias: settings.payment_transfer_alias,
      whatsapp: settings.whatsapp,
    },
  });

  async function submit(values: SettingsValues) {
    setMessage(null);
    const result = await saveSettings(values);
    if (!result.ok) {
      setMessage({ type: "error", text: result.error });
      return;
    }
    setMessage({ type: "success", text: "Ajustes guardados correctamente." });
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="grid gap-4 sm:grid-cols-2">
      <Field label="Nombre del local" error={errors.storeName?.message}>
        <Input {...register("storeName")} />
      </Field>
      <Field
        label="Alias de transferencia"
        error={errors.transferAlias?.message}
      >
        <Input {...register("transferAlias")} />
      </Field>
      <Field label="WhatsApp" error={errors.whatsapp?.message}>
        <Input type="tel" inputMode="tel" {...register("whatsapp")} />
      </Field>
      <div className="grid gap-3">
        <label className="flex items-center gap-3">
          <Switch {...register("isOpen")} />
          Tienda abierta para recibir pedidos
        </label>
        <label className="flex items-center gap-3">
          <Switch {...register("paymentCash")} />
          Aceptar efectivo
        </label>
        <label className="flex items-center gap-3">
          <Switch {...register("paymentTransfer")} />
          Aceptar transferencia
        </label>
      </div>
      {message && (
        <p
          role={message.type === "error" ? "alert" : "status"}
          className={`rounded-xl p-3 text-sm font-bold sm:col-span-2 ${message.type === "error" ? "bg-[var(--red)]/10 text-[var(--red)]" : "bg-green-100 text-green-800"}`}
        >
          {message.text}
        </p>
      )}
      <div className="flex justify-end sm:col-span-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : "Guardar ajustes"}
        </Button>
      </div>
    </form>
  );
}
