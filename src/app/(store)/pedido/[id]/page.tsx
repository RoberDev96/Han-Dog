import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
export const instant = false;

export default async function OrderConfirmation({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <main className="px-4 py-10 text-center">
      <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[var(--yel)] text-4xl">
        ✓
      </div>
      <p className="mt-5 text-sm font-extrabold text-[var(--mut)]">
        Pedido confirmado
      </p>
      <h1 className="mt-1 font-display text-4xl">#{id.replace("mock-", "")}</h1>
      <div className="mt-3">
        <Badge>Preparando</Badge>
      </div>
      <section className="mt-8 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5 text-left">
        <h2 className="font-display">Retiro en local</h2>
        <p className="mt-2 text-sm text-[var(--mut)]">
          Tu pedido estará listo en aproximadamente 25 minutos.
        </p>
        <div className="mt-4 border-t border-[var(--line)] pt-4 text-sm">
          <p>
            <strong>Cliente:</strong> Datos ingresados en el checkout
          </p>
          <p className="mt-1">
            <strong>Método:</strong> Elegido en el checkout
          </p>
        </div>
      </section>
      <Link href="/" className="mt-6 block">
        <Button className="w-full">Volver al menú</Button>
      </Link>
    </main>
  );
}
