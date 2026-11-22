import { redirect } from "next/navigation";
import { Topbar } from "@/components/dashboard/Topbar";
import { ProductForm } from "@/components/dashboard/ProductForm";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/server";
import { mapDbCategory } from "@/lib/mappers";
import { requireAdminRole } from "@/lib/supabase/permissions";

export const instant = false;

export default function NewProductPage() {
  return <NewProductForm />;
}

async function NewProductForm() {
  await requireAdminRole();
  const supabase = await createClient();
  const { data: categories, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  if (error)
    throw new Error(`Could not load product categories: ${error.message}`);
  if (categories.length === 0) redirect("/dashboard/categorias");

  return (
    <>
      <Topbar title="Nuevo producto" />
      <main className="p-4 md:p-6">
        <Card className="p-5">
          <ProductForm categories={categories.map(mapDbCategory)} />
        </Card>
      </main>
    </>
  );
}
