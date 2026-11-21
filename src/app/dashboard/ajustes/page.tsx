import { Topbar } from "@/components/dashboard/Topbar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { createClient } from "@/lib/supabase/server";
import { requireAdminRole } from "@/lib/supabase/permissions";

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
          <dl className="grid gap-4 sm:grid-cols-2">
            <Setting
              label="WhatsApp"
              value={settings.whatsapp || "Sin configurar"}
            />
            <Setting
              label="Alias de transferencia"
              value={settings.payment_transfer_alias || "Sin configurar"}
            />
            <Setting
              label="Pago en efectivo"
              value={settings.payment_cash ? "Habilitado" : "Deshabilitado"}
            />
            <Setting
              label="Transferencia"
              value={settings.payment_transfer ? "Habilitado" : "Deshabilitado"}
            />
          </dl>
          <p className="mt-6 rounded-xl bg-[var(--yel)]/30 p-3 text-sm font-bold">
            La edición de ajustes estará disponible en Fase 3.
          </p>
        </Card>
      </main>
    </>
  );
}

function Setting({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-bold uppercase text-[var(--mut)]">{label}</dt>
      <dd className="mt-1 font-extrabold">{value}</dd>
    </div>
  );
}
