import { Topbar } from "@/components/dashboard/Topbar";
import { Card } from "@/components/ui/Card";
import { ProductForm } from "@/components/dashboard/ProductForm";
export default function NewProductPage() {
  return (
    <>
      <Topbar title="Nuevo producto" />
      <main className="p-4 md:p-6">
        <Card className="p-5">
          <ProductForm />
        </Card>
      </main>
    </>
  );
}
