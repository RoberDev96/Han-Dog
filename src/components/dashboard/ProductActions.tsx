"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { deactivateProduct } from "@/app/dashboard/productos/actions";
import { Button } from "@/components/ui/Button";

export function ProductActions({
  productId,
  isActive,
}: {
  productId: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function deactivate() {
    if (!window.confirm("¿Desactivar este producto del menú?")) return;
    setError(null);
    startTransition(async () => {
      const result = await deactivateProduct(productId);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href={`/dashboard/productos/${productId}/editar`}
        aria-label="Editar producto"
        className="grid h-10 w-10 place-items-center rounded-lg border border-[var(--line)]"
      >
        <Pencil size={16} />
      </Link>
      {isActive && (
        <Button
          type="button"
          variant="danger"
          className="h-10 min-h-10 px-3"
          aria-label="Desactivar producto"
          disabled={isPending}
          onClick={deactivate}
        >
          <Trash2 size={16} />
        </Button>
      )}
      {error && (
        <span role="alert" className="text-xs text-[var(--red)]">
          {error}
        </span>
      )}
    </div>
  );
}
