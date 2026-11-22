"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/stores/cart";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export function CartSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const items = useCart((state) => state.items);
  const total = useCart((state) => state.total());
  const updateQuantity = useCart((state) => state.updateQuantity);
  const removeItem = useCart((state) => state.removeItem);
  return (
    <Modal open={open} onClose={onClose} title="Tu bandeja">
      {items.length === 0 ? (
        <div className="py-5 text-center">
          <p className="text-sm text-[var(--mut)]">Tu bandeja está vacía.</p>
          <Button className="mt-4" onClick={onClose}>
            Seguir pidiendo
          </Button>
        </div>
      ) : (
        <>
          <div className="max-h-[55vh] space-y-3 overflow-auto">
            {items.map((item) => (
              <article
                key={item.uid}
                className="flex gap-3 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-3"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[var(--line)]">
                  <Image
                    src={
                      item.imageUrl ??
                      "https://placehold.co/160x160/ffc93c/1a1210/png?text=Han"
                    }
                    alt={item.imageUrl ? item.name : ""}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2">
                    <strong className="truncate">{item.name}</strong>
                    <strong className="shrink-0">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </strong>
                  </div>
                  {item.selectedOptions.length > 0 && (
                    <p className="mt-1 text-xs text-[var(--mut)]">
                      {item.selectedOptions
                        .map((option) => option.name)
                        .join(", ")}
                    </p>
                  )}
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center rounded-lg border border-[var(--line)]">
                      <button
                        aria-label="Disminuir"
                        className="h-8 w-8"
                        onClick={() =>
                          updateQuantity(item.uid, item.quantity - 1)
                        }
                      >
                        <Minus size={14} className="mx-auto" />
                      </button>
                      <span className="w-7 text-center text-sm font-bold">
                        {item.quantity}
                      </span>
                      <button
                        aria-label="Aumentar"
                        disabled={item.quantity >= 50}
                        className="h-8 w-8"
                        onClick={() =>
                          updateQuantity(item.uid, item.quantity + 1)
                        }
                      >
                        <Plus size={14} className="mx-auto" />
                      </button>
                    </div>
                    <button
                      aria-label={`Eliminar ${item.name}`}
                      className="text-[var(--red)]"
                      onClick={() => removeItem(item.uid)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between rounded-xl border border-[var(--line)] px-4 py-3">
            <span className="font-bold">Total</span>
            <strong className="text-xl">{formatCurrency(total)}</strong>
          </div>
          <div className="mt-3 grid gap-2">
            <Link href="/checkout" onClick={onClose}>
              <Button className="w-full">Ir a pagar</Button>
            </Link>
            <Button variant="secondary" onClick={onClose}>
              Seguir pidiendo
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}
