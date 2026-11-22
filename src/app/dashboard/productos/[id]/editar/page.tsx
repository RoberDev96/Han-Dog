import { notFound } from "next/navigation";
import { Topbar } from "@/components/dashboard/Topbar";
import { ProductForm } from "@/components/dashboard/ProductForm";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/server";
import {
  mapDbCategory,
  mapDbProduct,
  type ProductWithOptions,
} from "@/lib/mappers";
import { requireAdminRole } from "@/lib/supabase/permissions";
import { z } from "zod";

export const instant = false;

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminRole();
  const { id } = await params;
  const productId = z.string().uuid().safeParse(id);
  if (!productId.success) notFound();

  const supabase = await createClient();
  const [productResult, categoriesResult] = await Promise.all([
    supabase
      .from("products")
      .select("*, option_groups(*, option_items(*))")
      .eq("id", productId.data)
      .maybeSingle(),
    supabase.from("categories").select("*").order("sort_order"),
  ]);
  if (productResult.error)
    throw new Error(`Could not load product: ${productResult.error.message}`);
  if (categoriesResult.error)
    throw new Error(
      `Could not load product categories: ${categoriesResult.error.message}`,
    );
  if (!productResult.data) notFound();

  return (
    <>
      <Topbar title="Editar producto" />
      <main className="p-4 md:p-6">
        <Card className="p-5">
          <ProductForm
            product={mapDbProduct(productResult.data as ProductWithOptions)}
            categories={categoriesResult.data.map(mapDbCategory)}
          />
        </Card>
      </main>
    </>
  );
}
