import { Topbar } from "@/components/dashboard/Topbar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { createClient } from "@/lib/supabase/server";
import { requireAdminRole } from "@/lib/supabase/permissions";
import { SettingsForm } from "@/components/dashboard/SettingsForm";

export const instant = false;

export default async function SettingsPage() {
  await requireAdminRole();
  const supabase = await createClient();
  const { data: settings, error } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", 1)
    .single();
  if (error) throw new Error(`Could not load store settings: ${error.message}`);
  return (
    <>
      <Topbar title="Ajustes" />
      <main className="p-4 md:p-6">
        <Card className="max-w-2xl p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display">{settings.store_name}</h2>
            <Badge>{settings.is_open ? "Abierta" : "Cerrada"}</Badge>
          </div>
          <SettingsForm settings={settings} />
        </Card>
      </main>
    </>
  );
}
