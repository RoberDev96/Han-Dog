import { Topbar } from "@/components/dashboard/Topbar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { createClient } from "@/lib/supabase/server";
import { requireAdminRole } from "@/lib/supabase/permissions";

export const instant = false;

export default async function CategoriesPage() {
  await requireAdminRole();
  const supabase = await createClient();
  const { data: categories, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order");
  if (error) throw new Error(`Could not load categories: ${error.message}`);
  return (
    <>
      <Topbar title="Categorías" />
      <main className="p-4 md:p-6">
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            disabled
            title="Disponible en Fase 3"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--red)] px-4 text-sm font-extrabold text-white opacity-50"
          >
            + Nueva categoría · Fase 3
          </button>
        </div>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[var(--mut)]">
                <tr>
                  <th className="px-4 py-3">Nombre</th>
                  <th>Slug</th>
                  <th>Orden</th>
                  <th>Activa</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr
                    key={category.id}
                    className="border-t border-[var(--line)]"
                  >
                    <td className="px-4 py-3 font-bold">{category.name}</td>
                    <td>{category.slug}</td>
                    <td>{category.sort_order}</td>
                    <td>
                      <Badge
                        className={category.is_active ? "" : "bg-[var(--line)]"}
                      >
                        {category.is_active ? "Sí" : "No"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {categories.length === 0 && (
              <p className="p-5 text-sm text-[var(--mut)]">
                No hay categorías visibles para tu rol.
              </p>
            )}
          </div>
        </Card>
      </main>
    </>
  );
}
