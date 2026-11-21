"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { Button } from "@/components/ui/Button";
import {
  settingsSchema,
  type SettingsValues,
} from "@/lib/validations/settings";
import { storeSettings } from "@/lib/mock-data";

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: storeSettings,
  });
  function save() {
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }
  return (
    <>
      <Topbar title="Ajustes" />
      <main className="p-4 md:p-6">
        <Card className="max-w-2xl p-5">
          <form
            onSubmit={handleSubmit(save)}
            className="grid gap-4 sm:grid-cols-2"
          >
            <Field label="Nombre de tienda" error={errors.storeName?.message}>
              <Input {...register("storeName")} />
            </Field>
            <Field label="WhatsApp" error={errors.whatsapp?.message}>
              <Input {...register("whatsapp")} />
            </Field>
            <label className="flex items-center gap-3">
              <Switch {...register("isOpen")} />
              Tienda abierta
            </label>
            <Field
              label="Alias de transferencia"
              error={errors.transferAlias?.message}
            >
              <Input {...register("transferAlias")} />
            </Field>
            <label className="flex items-center gap-3">
              <Switch {...register("paymentCash")} />
              Pago en efectivo
            </label>
            <label className="flex items-center gap-3">
              <Switch {...register("paymentTransfer")} />
              Pago por transferencia
            </label>
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit">
                {saved ? "Guardado" : "Guardar ajustes"}
              </Button>
            </div>
          </form>
        </Card>
      </main>
    </>
  );
}
