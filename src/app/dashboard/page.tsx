import { ShoppingBag, DollarSign, ReceiptText, Clock } from "lucide-react";
import { Topbar } from "@/components/dashboard/Topbar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { createClient } from "@/lib/supabase/server";
import { mapDbOrder, type OrderWithItems } from "@/lib/mappers";
import { formatCurrency } from "@/lib/utils";
import { orderStatuses } from "@/lib/constants";
import { requireAdminRole } from "@/lib/supabase/permissions";
import { OrdersRealtime } from "@/components/dashboard/OrdersRealtime";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  getDateKeyInTimeZone,
  startOfDateInTimeZone,
  STORE_TIME_ZONE,
} from "@/lib/timezone";

export const instant = false;

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="p-6 text-sm text-[var(--mut)]">Cargando resumen…</main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  await connection();
  await requireAdminRole();
  const supabase = await createClient();
  const now = new Date();
  const todayStart = startOfDateInTimeZone(
    getDateKeyInTimeZone(now),
  ).toISOString();
  const [todayResult, latestResult] = await Promise.all([
    supabase
      .from("orders")
      .select("total,status")
      .gte("created_at", todayStart)
      .lte("created_at", now.toISOString()),
    supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);
  if (todayResult.error)
    throw new Error(
      `Could not load today's order metrics: ${todayResult.error.message}`,
    );
  if (latestResult.error)
    throw new Error(
      `Could not load recent orders: ${latestResult.error.message}`,
    );

  const todayOrders = todayResult.data ?? [];
  const sales = todayOrders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + order.total, 0);
  const validOrders = todayOrders.filter(
    (order) => order.status !== "cancelled",
  );
  const pending = todayOrders.filter((order) =>
    ["pending", "confirmed", "preparing"].includes(order.status),
  ).length;
  const stats = [
    ["Pedidos hoy", String(todayOrders.length), ShoppingBag],
    ["Ventas hoy", formatCurrency(sales), DollarSign],
    [
      "Ticket promedio",
      formatCurrency(validOrders.length ? sales / validOrders.length : 0),
      ReceiptText,
    ],
    ["Pedidos pendientes", String(pending), Clock],
  ] as const;
  const latest = (latestResult.data as OrderWithItems[]).map(mapDbOrder);

  return (
    <>
      <OrdersRealtime scope="dashboard" />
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
                {latest.map((order) => (
                  <tr key={order.id} className="border-t border-[var(--line)]">
                    <td className="px-4 py-3 font-bold">
                      #{String(order.orderNumber).padStart(3, "0")}
                    </td>
                    <td>{order.customerName}</td>
                    <td>
                      {new Date(order.createdAt).toLocaleTimeString("es-AR", {
                        timeZone: STORE_TIME_ZONE,
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td>{formatCurrency(order.total)}</td>
                    <td>
                      <Badge>
                        {orderStatuses.find(
                          (status) => status.value === order.status,
                        )?.label ?? order.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {latest.length === 0 && (
              <p className="p-5 text-sm text-[var(--mut)]">
                Todavía no hay pedidos.
              </p>
            )}
          </div>
        </Card>
      </main>
    </>
  );
}
