import { Topbar } from "@/components/dashboard/Topbar";
import { createClient } from "@/lib/supabase/server";
import { requireAdminRole } from "@/lib/supabase/permissions";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ProductsTable } from "@/components/dashboard/ProductsTable";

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
          <Link href="/dashboard/productos/nuevo">
            <Button>+ Nuevo producto</Button>
          </Link>
        </div>
        <ProductsTable products={products} />
      </main>
    </>
  );
}
