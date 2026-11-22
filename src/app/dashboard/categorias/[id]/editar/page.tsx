import { notFound } from "next/navigation";
import { z } from "zod";
import { Topbar } from "@/components/dashboard/Topbar";
import { CategoryForm } from "@/components/dashboard/CategoryForm";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/server";
import { mapDbCategory } from "@/lib/mappers";
import { requireAdminRole } from "@/lib/supabase/permissions";

export const instant = false;

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminRole();
  const { id } = await params;
  const categoryId = z.string().uuid().safeParse(id);
  if (!categoryId.success) notFound();

  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("categories")
    .select("*")
    .eq("id", categoryId.data)
    .maybeSingle();
  if (error) throw new Error(`Could not load category: ${error.message}`);
  if (!row) notFound();

  return (
    <>
      <Topbar title="Editar categoría" />
      <main className="p-4 md:p-6">
        <Card className="max-w-2xl p-5">
          <CategoryForm category={mapDbCategory(row)} />
        </Card>
      </main>
    </>
  );
}
