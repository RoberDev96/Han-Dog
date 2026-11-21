"use client";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  checkoutSchema,
  type CheckoutValues,
} from "@/lib/validations/checkout";
import { useCart } from "@/stores/cart";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";

export function CheckoutForm() {
  const router = useRouter();
  const clear = useCart((state) => state.clear);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { paymentMethod: "cash" },
  });
  function submit() {
    clear();
    router.push("/pedido/mock-104");
  }
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4">
      <Field label="Nombre" error={errors.customerName?.message}>
        <Input {...register("customerName")} placeholder="Tu nombre" />
      </Field>
      <Field label="Teléfono" error={errors.customerPhone?.message}>
        <Input {...register("customerPhone")} placeholder="11 1234-5678" />
      </Field>
      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-extrabold">Método de pago</legend>
        <label className="flex items-center gap-2 rounded-xl border border-[var(--line)] p-3">
          <input type="radio" value="cash" {...register("paymentMethod")} />
          Efectivo
        </label>
        <label className="flex items-center gap-2 rounded-xl border border-[var(--line)] p-3">
          <input type="radio" value="transfer" {...register("paymentMethod")} />
          Transferencia
        </label>
        {errors.paymentMethod && (
          <p className="text-xs font-bold text-[var(--red)]">
            {errors.paymentMethod.message}
          </p>
        )}
      </fieldset>
      <Field label="Notas" error={errors.notes?.message}>
        <Textarea
          {...register("notes")}
          placeholder="Aclaraciones opcionales"
        />
      </Field>
      <Button type="submit" className="w-full">
        Confirmar pedido
      </Button>
    </form>
  );
}
