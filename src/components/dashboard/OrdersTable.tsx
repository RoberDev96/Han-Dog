"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import type { Order } from "@/types";
import { OrderStatusSelect } from "@/components/dashboard/OrderStatusSelect";
import { Modal } from "@/components/ui/Modal";
import { formatCurrency } from "@/lib/utils";
import { formatDateTime } from "@/lib/utils/format-date";

function optionLabel(option: unknown) {
  if (typeof option === "string") return option;
  if (typeof option !== "object" || option === null) return "";
  const value = option as Record<string, unknown>;
  const name = typeof value.name === "string" ? value.name : "";
  const group = typeof value.groupName === "string" ? value.groupName : "";
  return group && name ? `${group}: ${name}` : name;
}

export function OrdersTable({ orders }: { orders: Order[] }) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  return (
    <>
      <div className="overflow-x-auto">
        {/* text-[var(--ink)] asegura el color correcto en la tabla */}
        <table className="w-full text-left text-sm text-(--ink)">
          <thead className="text-(--mut)">
            <tr>
              <th className="px-4 py-3">Pedido</th>
              <th>Cliente</th>
              <th>Fecha y Hora</th>
              <th>Retiro</th>
              <th>Items</th>
              <th>Total</th>
              <th>Estado</th>
              <th className="px-4">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-t border-(--line)">
                <td className="px-4 py-3 font-bold">
                  #{String(order.orderNumber).padStart(3, "0")}
                </td>
                <td>{order.customerName}</td>
                <td>{formatDateTime(order.createdAt)}</td>
                <td>
                  {order.pickupMinutes === undefined
                    ? "Sin dato"
                    : order.pickupMinutes === null
                      ? "Lo antes posible"
                      : `En ${order.pickupMinutes} min`}
                </td>
                <td>
                  {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                </td>
                <td>{formatCurrency(order.total)}</td>
                <td>
                  <OrderStatusSelect orderId={order.id} status={order.status} />
                </td>
                <td className="px-4">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(order)}
                    aria-label={`Ver Comanda del pedido ${order.orderNumber}`}
                    className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-full border border-(--line) px-3 text-xs font-bold hover:bg-(--line)"
                  >
                    <Eye size={15} /> Ver Comanda
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={selectedOrder !== null}
        onClose={() => setSelectedOrder(null)}
        title={
          selectedOrder
            ? `Comanda #${String(selectedOrder.orderNumber).padStart(3, "0")}`
            : "Comanda"
        }
      >
        {selectedOrder && (
          <div className="space-y-5 text-sm text-(--ink)">
            <section className="space-y-1">
              <h3 className="font-extrabold text-(--ink)">
                {selectedOrder.customerName}
              </h3>
              <p className="text-(--mut)">{selectedOrder.customerPhone}</p>
              {selectedOrder.notes && (
                <p className="rounded-xl bg-(--bg) p-3 text-(--ink)">
                  <span className="font-bold">Nota del pedido:</span>{" "}
                  {selectedOrder.notes}
                </p>
              )}
            </section>

            <section>
              <h3 className="mb-2 font-extrabold text-(--ink)">Productos</h3>
              <ul className="divide-y divide-(--line)">
                {selectedOrder.order_items.map((item) => {
                  const options = Array.isArray(item.options)
                    ? item.options.map(optionLabel).filter(Boolean)
                    : [];
                  return (
                    <li key={item.id} className="py-3">
                      <div className="flex justify-between gap-3 font-bold text-(--ink)">
                        <span>
                          {item.product_name} x{item.quantity}
                        </span>
                        <span className="shrink-0">
                          {formatCurrency(item.unit_price * item.quantity)}
                        </span>
                      </div>
                      {options.length > 0 && (
                        <p className="mt-1 text-(--mut)">
                          Opciones: {options.join(", ")}
                        </p>
                      )}
                      {item.notes && (
                        <p className="mt-1 text-(--ink)">
                          <span className="font-semibold">Nota:</span>{" "}
                          {item.notes}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="flex items-end justify-between border-t border-(--line) pt-3">
              <div>
                <p className="text-(--mut)">Pago</p>
                <p className="font-bold text-(--ink)">
                  {selectedOrder.paymentMethod === "cash"
                    ? "Efectivo"
                    : "Transferencia"}
                </p>
              </div>
              <p className="text-lg font-extrabold text-(--ink)">
                Total: {formatCurrency(selectedOrder.total)}
              </p>
            </section>
          </div>
        )}
      </Modal>
    </>
  );
}
