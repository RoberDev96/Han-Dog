import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Topbar } from "@/components/dashboard/Topbar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/server";
import { mapDbOrder, type OrderWithItems } from "@/lib/mappers";
import { orderStatuses } from "@/lib/constants";
import { z } from "zod";
import { OrdersRealtime } from "@/components/dashboard/OrdersRealtime";
import { OrdersTable } from "@/components/dashboard/OrdersTable";

export const instant = false;

const statusSchema = z.enum([
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "delivered",
  "cancelled",
]);

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status: rawStatus } = await searchParams;
  const statusResult = rawStatus ? statusSchema.safeParse(rawStatus) : null;
  const status = statusResult?.success ? statusResult.data : null;
  const supabase = await createClient();
  let query = supabase
    .from("orders")
    .select(
      "id, order_day, daily_number, customer_name, customer_phone, status, payment_method, pickup_minutes, subtotal, total, notes, created_at, updated_at, order_items(*)",
    )
    .order("created_at", { ascending: false })
    .limit(50);
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw new Error(`Could not load orders: ${error.message}`);
  const orders = (data as OrderWithItems[]).map(mapDbOrder);

  return (
    <>
      <OrdersRealtime scope="orders" />
      <Topbar title="Pedidos" />
      <main className="p-4 md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2 overflow-x-auto">
            <Link
              href="/dashboard/pedidos"
              className={`shrink-0 rounded-full px-3 py-2 text-xs font-extrabold ${!status ? "bg-(--ink) text-(--bg)" : "border border-(--line)"}`}
            >
              Todos
            </Link>
            {orderStatuses.map((item) => (
              <Link
                key={item.value}
                href={`/dashboard/pedidos?status=${item.value}`}
                className={`shrink-0 rounded-full px-3 py-2 text-xs font-extrabold ${status === item.value ? "bg-(--ink) text-(--bg)" : "border border-(--line)"}`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <form action="/dashboard/pedidos" className="ml-auto">
            {status && <input type="hidden" name="status" value={status} />}
            <Button type="submit" variant="secondary">
              <RefreshCw size={15} />
              Actualizar
            </Button>
          </form>
        </div>
        <Card className="overflow-hidden">
          <OrdersTable orders={orders} />
          {orders.length === 0 && (
            <p className="p-5 text-sm text-(--mut)">
              No hay pedidos para este filtro.
            </p>
          )}
        </Card>
      </main>
    </>
  );
}
