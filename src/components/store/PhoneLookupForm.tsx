"use client";

import { useEffect, useState } from "react";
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
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown === 0) return;
    const timer = window.setTimeout(
      () => setCooldown((value) => value - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading || cooldown > 0) return;
    setLoading(true);
    setError(null);
    try {
      const result = await lookupOrder(orderId, phone);
      if (!result.ok) {
        setError(result.error);
        setCooldown(3);
        return;
      }
      router.refresh();
    } catch (error) {
      console.error("Could not look up public order:", error);
      setError("No pudimos consultar el pedido. Intentá nuevamente.");
      setCooldown(3);
    } finally {
      setLoading(false);
    }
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
      <Button className="mt-4 w-full" disabled={loading || cooldown > 0}>
        {loading
          ? "Buscando..."
          : cooldown > 0
            ? `Esperá ${cooldown} s`
            : "Ver pedido"}
      </Button>
    </form>
  );
}
