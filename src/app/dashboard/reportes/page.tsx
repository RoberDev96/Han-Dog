import { CalendarDays, DollarSign } from "lucide-react";
import { Topbar } from "@/components/dashboard/Topbar";
import { Card } from "@/components/ui/Card";
import { SalesChart } from "@/components/dashboard/SalesChart";
import { createClient } from "@/lib/supabase/server";
import { requireAdminRole } from "@/lib/supabase/permissions";
import { formatCurrency } from "@/lib/utils";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  addDaysToDateKey,
  getDateKeyInTimeZone,
  startOfDateInTimeZone,
} from "@/lib/timezone";

export const instant = false;

export default function ReportsPage() {
  return (
    <Suspense
      fallback={
        <main className="p-6 text-sm text-[var(--mut)]">
          Cargando reportes…
        </main>
      }
    >
      <ReportsContent />
    </Suspense>
  );
}

async function ReportsContent() {
  await connection();
  await requireAdminRole();
  const { sales7, sales30, chartDays, topProducts } =
    await loadReportsData();

  return (
    <>
      <Topbar title="Reportes" />
      <main className="grid gap-5 p-4 md:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ["Ventas últimos 7 días", sales7, CalendarDays],
            ["Ventas últimos 30 días", sales30, DollarSign],
          ].map(([label, value, Icon]) => {
            const MetricIcon = Icon as typeof CalendarDays;
            return (
              <Card key={label as string} className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[var(--mut)]">
                    {label as string}
                  </span>
                  <MetricIcon size={19} />
                </div>
                <strong className="mt-3 block text-2xl">
                  {formatCurrency(value as number)}
                </strong>
              </Card>
            );
          })}
        </div>
        <Card className="p-4 md:p-5">
          <h2 className="mb-5 font-display">
            Ventas diarias · últimos 30 días
          </h2>
          <SalesChart days={chartDays} />
        </Card>
        <Card className="overflow-hidden">
          <div className="border-b border-[var(--line)] p-4">
            <h2 className="font-display">Top 5 de productos más vendidos</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[var(--mut)]">
                <tr>
                  <th className="px-4 py-3">Producto</th>
                  <th className="py-3">Unidades</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map(([name, quantity]) => (
                  <tr key={name} className="border-t border-[var(--line)]">
                    <td className="px-4 py-3 font-bold">{name}</td>
                    <td>{quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!topProducts.length && (
              <p className="p-4 text-sm text-[var(--mut)]">
                Todavía no hay ventas en este período.
              </p>
            )}
          </div>
        </Card>
      </main>
    </>
  );
}

async function loadReportsData() {
  const supabase = await createClient();
  const now = new Date();
  const todayKey = getDateKeyInTimeZone(now);
  const firstDayKey = addDaysToDateKey(todayKey, -29);
  const firstDayStart = startOfDateInTimeZone(firstDayKey);
  const startIso = firstDayStart.toISOString();
  const allOrders: {
    id: string;
    total: number;
    status: string;
    created_at: string;
  }[] = [];
  const allItems: {
    order_id: string;
    product_name: string;
    quantity: number;
  }[] = [];
  for (let offset = 0; ;) {
    const { data, error } = await supabase
      .from("orders")
      .select("id,total,status,created_at")
      .gte("created_at", startIso)
      .lte("created_at", now.toISOString())
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + 499);
    if (error) throw new Error(`No pudimos cargar ventas: ${error.message}`);
    const batch = data ?? [];
    if (!batch.length) break;
    allOrders.push(...batch);
    offset += batch.length;
  }
  for (let offset = 0; ;) {
    const { data, error } = await supabase
      .from("order_items")
      .select("order_id,product_name,quantity,orders!inner(status,created_at)")
      .gte("orders.created_at", startIso)
      .lte("orders.created_at", now.toISOString())
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + 499);
    if (error)
      throw new Error(`No pudimos cargar productos vendidos: ${error.message}`);
    const batch = data ?? [];
    if (!batch.length) break;
    allItems.push(...batch);
    offset += batch.length;
  }

  const orders = allOrders.filter((order) => order.status !== "cancelled");
  const firstDay7Key = addDaysToDateKey(todayKey, -6);
  const sales7 = orders
    .filter(
      (order) =>
        getDateKeyInTimeZone(new Date(order.created_at)) >= firstDay7Key,
    )
    .reduce((sum, order) => sum + Number(order.total), 0);
  const sales30 = orders.reduce((sum, order) => sum + Number(order.total), 0);
  const daily = new Map<string, number>();
  for (const order of orders) {
    const day = getDateKeyInTimeZone(new Date(order.created_at));
    daily.set(day, (daily.get(day) ?? 0) + Number(order.total));
  }
  const chartDays = Array.from({ length: 30 }, (_, index) => {
    const key = addDaysToDateKey(firstDayKey, index);
    return { date: key, total: daily.get(key) ?? 0 };
  });
  const validOrderIds = new Set(orders.map((order) => order.id));
  const products = new Map<string, number>();
  for (const item of allItems) {
    if (validOrderIds.has(item.order_id))
      products.set(
        item.product_name,
        (products.get(item.product_name) ?? 0) + item.quantity,
      );
  }
  const topProducts = [...products].sort((a, b) => b[1] - a[1]).slice(0, 5);

  return { sales7, sales30, chartDays, topProducts };
}
