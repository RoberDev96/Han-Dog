"use client";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/stores/cart";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function CartPage() {
  const { items, updateQuantity, removeItem, total } = useCart();

  return (
    <main className="px-4 py-5">
      <header className="mb-5 flex items-center gap-3">
        <Link
          href="/"
          aria-label="Volver al menú"
          className="grid h-10 w-10 place-items-center rounded-full border border-(--line)"
        >
          <ArrowLeft size={18} />
        </Link>
        <h1 className="font-display text-2xl">Tu pedido</h1>
      </header>
      {items.length === 0 ? (
        <EmptyState
          title="Tu carrito está vacío"
          description="Elegí algo rico del menú."
          action={
            <Link href="/">
              <Button>Ver menú</Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {items.map((item) => (
              <article
                key={item.uid}
                className="flex gap-3 rounded-2xl border border-(--line) bg-(--card) p-3"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-(--line)">
                  <Image
                    src={
                      item.imageUrl ??
                      "https://placehold.co/160x160/ffc93c/1a1210/png?text=Han"
                    }
                    alt={item.imageUrl ? item.name : ""}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-extrabold">{item.name}</h2>
                  {item.selectedOptions.length > 0 && (
                    <p className="mt-1 text-xs text-(--mut)">
                      {item.selectedOptions
                        .map((option) => option.name)
                        .join(", ")}
                    </p>
                  )}
                  <strong className="mt-2 block">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </strong>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center rounded-lg border border-(--line)">
                      <button
                        onClick={() =>
                          updateQuantity(item.uid, item.quantity - 1)
                        }
                        aria-label="Disminuir"
                        className="h-8 w-8"
                      >
                        <Minus size={14} className="mx-auto" />
                      </button>
                      <span className="w-7 text-center text-sm font-extrabold">
                        {item.quantity}
                      </span>
                      <button
                        disabled={item.quantity >= 50}
                        onClick={() =>
                          updateQuantity(item.uid, item.quantity + 1)
                        }
                        aria-label="Aumentar"
                        className="h-8 w-8"
                      >
                        <Plus size={14} className="mx-auto" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.uid)}
                      aria-label={`Eliminar ${item.name}`}
                      className="text-(--red)"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-between rounded-2xl border border-(--line) px-4 py-3">
            <span className="text-sm font-bold">Total</span>
            <strong className="text-xl">{formatCurrency(total())}</strong>
          </div>
          <div className="mt-4 grid gap-2">
            <Link href="/checkout">
              <Button className="w-full">Ir a pagar</Button>
            </Link>
            <Link href="/">
              <Button variant="secondary" className="w-full">
                Seguir pidiendo
              </Button>
            </Link>
          </div>
        </>
      )}
    </main>
  );
}
