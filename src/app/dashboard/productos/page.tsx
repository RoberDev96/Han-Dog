"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Topbar } from "@/components/dashboard/Topbar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { products as initialProducts, categories } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

export default function ProductsPage() {
  const [products, setProducts] = useState(initialProducts);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const deleting = products.find((product) => product.id === deleteId);
  return (
    <>
      <Topbar title="Productos" />
      <main className="p-4 md:p-6">
        <div className="mb-4 flex justify-end">
          <Link href="/dashboard/productos/nuevo">
            <Button>
              <Plus size={17} />
              Nuevo producto
            </Button>
          </Link>
        </div>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[var(--mut)]">
                <tr>
                  <th className="px-4 py-3">Producto</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr
                    key={product.id}
                    className="border-t border-[var(--line)]"
                  >
                    <td className="flex items-center gap-3 px-4 py-3">
                      <div className="relative h-10 w-10 overflow-hidden rounded-lg">
                        <Image
                          src={product.imageUrl || "https://placehold.co/80x80"}
                          alt=""
                          fill
                          sizes="40px"
                        />
                      </div>
                      <strong>{product.name}</strong>
                    </td>
                    <td>
                      {
                        categories.find(
                          (category) => category.id === product.categoryId,
                        )?.name
                      }
                    </td>
                    <td>{formatCurrency(product.price)}</td>
                    <td>
                      <Badge
                        className={product.isActive ? "" : "bg-[var(--line)]"}
                      >
                        {product.isActive ? "Activo" : "Inactivo"}
                      </Badge>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <Link
                          href={`/dashboard/productos/${product.id}/editar`}
                          aria-label={`Editar ${product.name}`}
                          className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--line)]"
                        >
                          <Pencil size={16} />
                        </Link>
                        <button
                          onClick={() => setDeleteId(product.id)}
                          aria-label={`Eliminar ${product.name}`}
                          className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--line)] text-[var(--red)]"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Modal
          open={Boolean(deleting)}
          onClose={() => setDeleteId(null)}
          title="Eliminar producto"
        >
          <p className="text-sm">
            ¿Querés eliminar <strong>{deleting?.name}</strong>?
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleteId(null)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setProducts((current) =>
                  current.filter((product) => product.id !== deleteId),
                );
                setDeleteId(null);
              }}
            >
              Eliminar
            </Button>
          </div>
        </Modal>
      </main>
    </>
  );
}
