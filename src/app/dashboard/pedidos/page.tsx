import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Topbar } from "@/components/dashboard/Topbar";
import { OrderStatusSelect } from "@/components/dashboard/OrderStatusSelect";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/server";
import { mapDbOrder, type OrderWithItems } from "@/lib/mappers";
import { formatCurrency } from "@/lib/utils";
import { orderStatuses } from "@/lib/constants";
import { z } from "zod";
import { OrdersRealtime } from "@/components/dashboard/OrdersRealtime";
import { STORE_TIME_ZONE } from "@/lib/timezone";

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
    .select("*, order_items(*)")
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
              className={`shrink-0 rounded-full px-3 py-2 text-xs font-extrabold ${!status ? "bg-[var(--ink)] text-[var(--bg)]" : "border border-[var(--line)]"}`}
            >
              Todos
            </Link>
            {orderStatuses.map((item) => (
              <Link
                key={item.value}
                href={`/dashboard/pedidos?status=${item.value}`}
                className={`shrink-0 rounded-full px-3 py-2 text-xs font-extrabold ${status === item.value ? "bg-[var(--ink)] text-[var(--bg)]" : "border border-[var(--line)]"}`}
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
                {orders.map((order) => (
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
                    <td>
                      {order.items.reduce(
                        (sum, item) => sum + item.quantity,
                        0,
                      )}
                    </td>
                    <td>{formatCurrency(order.total)}</td>
                    <td>
                      <OrderStatusSelect
                        orderId={order.id}
                        status={order.status}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && (
              <p className="p-5 text-sm text-[var(--mut)]">
                No hay pedidos para este filtro.
              </p>
            )}
          </div>
        </Card>
      </main>
    </>
  );
}
