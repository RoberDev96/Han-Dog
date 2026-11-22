import { Topbar } from "@/components/dashboard/Topbar";
import { CategoryForm } from "@/components/dashboard/CategoryForm";
import { Card } from "@/components/ui/Card";
import { requireAdminRole } from "@/lib/supabase/permissions";

export const instant = false;

export default async function NewCategoryPage() {
  await requireAdminRole();
  return (
    <>
      <Topbar title="Nueva categoría" />
      <main className="p-4 md:p-6">
        <Card className="max-w-2xl p-5">
          <CategoryForm />
        </Card>
      </main>
    </>
  );
}
