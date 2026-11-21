"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/Select";
import { orderStatuses } from "@/lib/constants";
import type { OrderStatus } from "@/types";
import { updateOrderStatus } from "@/app/dashboard/pedidos/actions";

export function OrderStatusSelect({
  orderId,
  status,
}: {
  orderId: string;
  status: OrderStatus;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function changeStatus(nextStatus: OrderStatus) {
    setError(null);
    startTransition(async () => {
      const result = await updateOrderStatus(orderId, nextStatus);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div>
      <Select
        aria-label="Cambiar estado del pedido"
        value={status}
        disabled={isPending}
        onChange={(event) => changeStatus(event.target.value as OrderStatus)}
        className="w-36"
      >
        {orderStatuses.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </Select>
      {error && (
        <span
          role="alert"
          className="mt-1 block max-w-36 text-xs text-[var(--red)]"
        >
          {error}
        </span>
      )}
    </div>
  );
}
