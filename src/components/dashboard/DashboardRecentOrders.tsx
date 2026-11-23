"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { orderStatuses } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types";

type RecentOrder = Pick<
  Order,
  "id" | "orderNumber" | "customerName" | "total"
> & {
  status: OrderStatus;
  createdAtLabel: string;
};

export function DashboardRecentOrders({
  orders,
  visibleLimit,
  hasMore,
}: {
  orders: RecentOrder[];
  visibleLimit: number;
  hasMore: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function showMore() {
    startTransition(() => {
      router.replace(`/dashboard?orders=${visibleLimit + 10}#ultimos-pedidos`, {
        scroll: false,
      });
    });
  }

  return (
    <section
      id="ultimos-pedidos"
      className="mt-6 overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--card)]"
    >
      <div className="border-b border-[var(--line)] p-4">
        <h2 className="font-display">
          Últimos {Math.min(visibleLimit, orders.length)} pedidos
        </h2>
        <p className="mt-1 text-xs text-[var(--mut)]">
          Historial: muestra los últimos {visibleLimit} pedidos, aunque sean de
          días anteriores. Los indicadores superiores corresponden al día de hoy.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-[var(--mut)]">
            <tr>
              <th className="px-4 py-3">Pedido</th>
              <th>Cliente</th>
              <th>Fecha y Hora</th>
              <th>Total</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-t border-[var(--line)]">
                <td className="px-4 py-3 font-bold">
                  #{String(order.orderNumber).padStart(3, "0")}
                </td>
                <td>{order.customerName}</td>
                <td>{order.createdAtLabel}</td>
                <td>{formatCurrency(order.total)}</td>
                <td>
                  <Badge>
                    {orderStatuses.find((item) => item.value === order.status)
                      ?.label ?? order.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && (
          <p className="p-5 text-sm text-[var(--mut)]">
            Todavía no hay pedidos.
          </p>
        )}
      </div>
      {hasMore && (
        <div className="flex justify-center border-t border-[var(--line)] p-4">
          <Button
            type="button"
            variant="secondary"
            onClick={showMore}
            disabled={isPending}
          >
            {isPending ? "Cargando…" : "Mostrar 10 más"}
          </Button>
        </div>
      )}
    </section>
  );
}
