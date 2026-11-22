"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useCart } from "@/stores/cart";
import { formatCurrency } from "@/lib/utils";
import { CheckoutForm } from "@/components/store/CheckoutForm";

export function CheckoutClient({
  transferAlias,
  paymentCash,
  paymentTransfer,
  isOpen,
}: {
  transferAlias: string;
  paymentCash: boolean;
  paymentTransfer: boolean;
  isOpen: boolean;
}) {
  const items = useCart((state) => state.items);
  const total = useCart((state) => state.total());
  return (
    <main className="px-4 py-5">
      <header className="mb-5 flex items-center gap-3">
        <Link
          href="/carrito"
          aria-label="Volver al carrito"
          className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)]"
        >
          <ArrowLeft size={18} />
        </Link>
        <h1 className="font-display text-2xl">Checkout</h1>
      </header>
      {items.length === 0 ? (
        <p className="rounded-2xl border border-[var(--line)] p-5 text-[var(--mut)]">
          No hay productos en el carrito.
        </p>
      ) : (
        <>
          {isOpen ? (
            <CheckoutForm
              transferAlias={transferAlias}
              paymentCash={paymentCash}
              paymentTransfer={paymentTransfer}
            />
          ) : (
            <p
              role="status"
              className="rounded-2xl bg-[var(--yel)]/30 p-4 text-sm font-bold"
            >
              La tienda está cerrada y no puede recibir pedidos en este momento.
            </p>
          )}
          <section className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4">
            <h2 className="mb-3 font-display">Resumen</h2>
            <div className="space-y-2">
              {items.map((item) => (
                <div key={item.uid} className="flex justify-between text-sm">
                  <span>
                    {item.quantity}× {item.name}
                  </span>
                  <strong>
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </strong>
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-between border-t border-[var(--line)] pt-3">
              <span className="font-bold">Total</span>
              <strong className="text-xl">{formatCurrency(total)}</strong>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
