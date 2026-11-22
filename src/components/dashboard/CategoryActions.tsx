"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { deactivateCategory } from "@/app/dashboard/categorias/actions";
import { Button } from "@/components/ui/Button";

export function CategoryActions({
  categoryId,
  isActive,
}: {
  categoryId: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function deactivate() {
    if (
      !window.confirm(
        "Se desactivarán también los productos de esta categoría. ¿Continuar?",
      )
    )
      return;
    setError(null);
    startTransition(async () => {
      const result = await deactivateCategory(categoryId);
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
        href={`/dashboard/categorias/${categoryId}/editar`}
        aria-label="Editar categoría"
        className="grid h-10 w-10 place-items-center rounded-lg border border-[var(--line)]"
      >
        <Pencil size={16} />
      </Link>
      {isActive && (
        <Button
          type="button"
          variant="danger"
          className="h-10 min-h-10 px-3"
          aria-label="Desactivar categoría"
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
