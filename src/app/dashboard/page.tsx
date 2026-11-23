import { ShoppingBag, DollarSign, ReceiptText, Clock } from "lucide-react";
import { Topbar } from "@/components/dashboard/Topbar";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/server";
import { mapDbOrder, type OrderWithItems } from "@/lib/mappers";
import { formatCurrency } from "@/lib/utils";
import { requireAdminRole } from "@/lib/supabase/permissions";
import { OrdersRealtime } from "@/components/dashboard/OrdersRealtime";
import { DashboardRecentOrders } from "@/components/dashboard/DashboardRecentOrders";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import {
  formatOrderDateTime,
  getDateKeyInTimeZone,
  startOfDateInTimeZone,
} from "@/lib/timezone";

export const instant = false;

export default function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ orders?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="p-6 text-sm text-[var(--mut)]">Cargando resumen…</main>
      }
    >
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardContent({
  searchParams,
}: {
  searchParams: Promise<{ orders?: string }>;
}) {
  await connection();
  await requireAdminRole();
  const { orders: rawOrderLimit } = await searchParams;
  const parsedOrderLimit = z.coerce
    .number()
    .int()
    .min(10)
    .max(10000)
    .multipleOf(10)
    .safeParse(rawOrderLimit);
  const orderLimit = parsedOrderLimit.success ? parsedOrderLimit.data : 10;
  const supabase = await createClient();
  const now = new Date();
  const todayStart = startOfDateInTimeZone(
    getDateKeyInTimeZone(now),
  ).toISOString();
  const [todayResult, pendingResult, latestResult] = await Promise.all([
    supabase
      .from("orders")
      .select("total,status")
      .gte("created_at", todayStart)
      .lte("created_at", now.toISOString()),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .in("status", ["pending", "confirmed"]),
    supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(orderLimit + 1),
  ]);
  if (todayResult.error)
    throw new Error(
      `Could not load today's order metrics: ${todayResult.error.message}`,
    );
  if (pendingResult.error)
    throw new Error(
      `Could not load pending order metrics: ${pendingResult.error.message}`,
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
  const pending = pendingResult.count ?? 0;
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
  const latestRows = (latestResult.data as OrderWithItems[]) ?? [];
  const hasMoreOrders = latestRows.length > orderLimit;
  const latest = latestRows.slice(0, orderLimit).map((row) => {
    const order = mapDbOrder(row);
    return {
      ...order,
      createdAtLabel: formatOrderDateTime(order.createdAt, now),
    };
  });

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
        <DashboardRecentOrders
          orders={latest}
          visibleLimit={orderLimit}
          hasMore={hasMoreOrders}
        />
      </main>
    </>
  );
}
