import { Topbar } from "@/components/dashboard/Topbar";
import { Card } from "@/components/ui/Card";
import { ProductForm } from "@/components/dashboard/ProductForm";
import { products } from "@/lib/mock-data";
export const instant = false;
export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = products.find((item) => item.id === id);
  return (
    <>
      <Topbar title="Editar producto" />
      <main className="p-4 md:p-6">
        <Card className="p-5">
          <ProductForm product={product} />
        </Card>
      </main>
    </>
  );
}
