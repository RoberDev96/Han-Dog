"use client";
import { ShoppingBag, DollarSign, ReceiptText, Clock } from "lucide-react";
import { Topbar } from "@/components/dashboard/Topbar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { orders } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

export default function DashboardPage() {
  const stats = [
    ["Pedidos hoy", "3", ShoppingBag],
    ["Ventas hoy", formatCurrency(24200), DollarSign],
    ["Ticket promedio", formatCurrency(8067), ReceiptText],
    ["Pedidos pendientes", "1", Clock],
  ] as const;
  return (
    <>
      <Topbar title="Resumen" />
      <main className="p-4 md:p-6">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(([label, value, Icon]) => (
            <Card key={label} className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[var(--mut)]">
                  {label}
                </span>
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--yel)]">
                  <Icon size={18} />
                </div>
              </div>
              <strong className="mt-3 block text-2xl">{value}</strong>
            </Card>
          ))}
        </div>
        <Card className="mt-6 overflow-hidden">
          <div className="border-b border-[var(--line)] p-4">
            <h2 className="font-display">Últimos pedidos</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[var(--mut)]">
                <tr>
                  <th className="px-4 py-3">Pedido</th>
                  <th>Cliente</th>
                  <th>Hora</th>
                  <th>Total</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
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
                    <td>{formatCurrency(order.total)}</td>
                    <td>
                      <Badge>{order.status}</Badge>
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
