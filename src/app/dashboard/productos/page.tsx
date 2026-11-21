import Image from "next/image";
import { Topbar } from "@/components/dashboard/Topbar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils";
import { requireAdminRole } from "@/lib/supabase/permissions";

export const instant = false;

export default async function ProductsPage() {
  await requireAdminRole();
  const supabase = await createClient();
  const { data: products, error } = await supabase
    .from("products")
    .select("*, categories(name)")
    .order("sort_order");
  if (error) throw new Error(`Could not load products: ${error.message}`);

  return (
    <>
      <Topbar title="Productos" />
      <main className="p-4 md:p-6">
        <div className="mb-4 flex justify-end">
          <ButtonDisabled />
        </div>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[var(--mut)]">
                <tr>
                  <th className="px-4 py-3">Producto</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr
                    key={product.id}
                    className="border-t border-[var(--line)]"
                  >
                    <td className="flex items-center gap-3 px-4 py-3">
                      <div className="relative h-10 w-10 overflow-hidden rounded-lg">
                        {product.image_url && (
                          <Image
                            src={product.image_url}
                            alt=""
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <strong>{product.name}</strong>
                    </td>
                    <td>{product.categories?.name ?? "—"}</td>
                    <td>{formatCurrency(product.price)}</td>
                    <td>
                      <Badge
                        className={product.is_active ? "" : "bg-[var(--line)]"}
                      >
                        {product.is_active ? "Activo" : "Inactivo"}
                      </Badge>
                    </td>
                    <td>
                      <span className="text-xs text-[var(--mut)]">
                        Disponible en Fase 3
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {products.length === 0 && (
              <p className="p-5 text-sm text-[var(--mut)]">
                No hay productos visibles para tu rol.
              </p>
            )}
          </div>
        </Card>
      </main>
    </>
  );
}

function ButtonDisabled() {
  return (
    <button
      type="button"
      disabled
      title="Disponible en Fase 3"
      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--red)] px-4 text-sm font-extrabold text-white opacity-50"
    >
      + Nuevo producto · Fase 3
    </button>
  );
}
