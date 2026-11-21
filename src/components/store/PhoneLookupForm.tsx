"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { lookupOrder } from "@/app/(store)/pedido/[id]/actions";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";

export function PhoneLookupForm({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    const result = await lookupOrder(orderId, phone);
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <form
      onSubmit={submit}
      className="mt-8 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4 text-left"
    >
      <h2 className="font-display">Consultá tu pedido</h2>
      <p className="my-2 text-sm text-[var(--mut)]">
        Ingresá el teléfono que usaste al pedir.
      </p>
      <Field label="Teléfono">
        <Input
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />
      </Field>
      {error && (
        <p role="alert" className="mt-2 text-sm font-bold text-[var(--red)]">
          {error}
        </p>
      )}
      <Button className="mt-4 w-full" disabled={loading}>
        {loading ? "Buscando..." : "Ver pedido"}
      </Button>
    </form>
  );
}
