"use client";
import { useState } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { orders as initialOrders } from "@/lib/mock-data";
import { orderStatuses } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import type { OrderStatus } from "@/types";

export default function OrdersPage() {
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [orderStates, setOrderStates] = useState(initialOrders);
  const visible =
    filter === "all"
      ? orderStates
      : orderStates.filter((order) => order.status === filter);
  return (
    <>
      <Topbar title="Pedidos" />
      <main className="p-4 md:p-6">
        <div className="mb-4 flex gap-2 overflow-x-auto">
          {(
            [
              "all",
              "pending",
              "confirmed",
              "preparing",
              "ready",
              "delivered",
              "cancelled",
            ] as const
          ).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`shrink-0 rounded-full px-3 py-2 text-xs font-extrabold ${filter === status ? "bg-[var(--ink)] text-[var(--bg)]" : "border border-[var(--line)]"}`}
            >
              {status === "all"
                ? "Todos"
                : orderStatuses.find((item) => item.value === status)?.label}
            </button>
          ))}
        </div>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[var(--mut)]">
                <tr>
                  <th className="px-4 py-3">Pedido</th>
                  <th>Cliente</th>
                  <th>Hora</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((order) => (
                  <tr key={order.id} className="border-t border-[var(--line)]">
                    <td className="px-4 py-3 font-bold">
                      #{order.orderNumber}
                    </td>
                    <td>{order.customerName}</td>
                    <td>
                      {new Date(order.createdAt).toLocaleTimeString("es-AR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td>
                      {order.items.reduce(
                        (sum, item) => sum + item.quantity,
                        0,
                      )}
                    </td>
                    <td>{formatCurrency(order.total)}</td>
                    <td>
                      <Select
                        aria-label={`Estado del pedido ${order.orderNumber}`}
                        value={order.status}
                        onChange={(event) =>
                          setOrderStates((current) =>
                            current.map((item) =>
                              item.id === order.id
                                ? {
                                    ...item,
                                    status: event.target.value as OrderStatus,
                                  }
                                : item,
                            ),
                          )
                        }
                        className="w-36"
                      >
                        {orderStatuses.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </main>
    </>
  );
}
