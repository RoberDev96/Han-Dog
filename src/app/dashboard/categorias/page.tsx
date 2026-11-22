import { Topbar } from "@/components/dashboard/Topbar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { createClient } from "@/lib/supabase/server";
import { requireAdminRole } from "@/lib/supabase/permissions";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { CategoryActions } from "@/components/dashboard/CategoryActions";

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
          <Link href="/dashboard/categorias/nueva">
            <Button>+ Nueva categoría</Button>
          </Link>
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
                  <th>Acciones</th>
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
                    <td>
                      <CategoryActions
                        categoryId={category.id}
                        isActive={category.is_active}
                      />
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
