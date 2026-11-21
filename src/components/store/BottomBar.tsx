"use client";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/stores/cart";
import { formatCurrency } from "@/lib/utils";
export function BottomBar() {
  const count = useCart((state) => state.count());
  const total = useCart((state) => state.total());
  return (
    <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-[560px] -translate-x-1/2 px-4 py-3 pb-[calc(.75rem+env(safe-area-inset-bottom))]">
      {count > 0 ? (
        <Link
          href="/carrito"
          className="flex h-14 items-center justify-between rounded-2xl bg-[var(--red)] px-5 text-white shadow-lg"
        >
          <span className="flex items-center gap-2 font-extrabold">
            <ShoppingBag size={20} />
            Ver carrito ({count})
          </span>
          <strong>{formatCurrency(total)}</strong>
        </Link>
      ) : (
        <button
          disabled
          className="h-14 w-full rounded-2xl bg-[var(--line)] text-[var(--mut)] font-extrabold"
        >
          Ver menú
        </button>
      )}
    </div>
  );
}
