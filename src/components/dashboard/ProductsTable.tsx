"use client";

import Image from "next/image";
import { useState } from "react";
import { Search, X } from "lucide-react";
import { ProductActions } from "@/components/dashboard/ProductActions";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { storefrontBuilderProductId } from "@/lib/constants";
import {
  resolveProductImageUrl,
  storefrontHeroImageUrl,
} from "@/lib/storefront-images";
import { formatCurrency } from "@/lib/utils";
import type { ProductRow } from "@/types";

type DashboardProduct = Pick<
  ProductRow,
  "id" | "name" | "price" | "image_url" | "is_active"
> & { categories: { name: string } | null };

export function ProductsTable({ products }: { products: DashboardProduct[] }) {
  const [search, setSearch] = useState("");
  const normalizedSearch = search.trim().toLocaleLowerCase("es-AR");
  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.categories?.name ?? ""}`
      .toLocaleLowerCase("es-AR")
      .includes(normalizedSearch),
  );

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-[var(--line)] p-4 sm:flex-row sm:items-center">
        <label className="relative block w-full sm:max-w-sm">
          <Search
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--mut)]"
          />
          <Input
            type="search"
            aria-label="Buscar productos"
            placeholder="Buscar por producto o categoría..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pr-10 pl-10"
          />
          {search && (
            <button
              type="button"
              aria-label="Limpiar búsqueda"
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-[var(--mut)] hover:bg-[var(--line)]"
            >
              <X size={16} />
            </button>
          )}
        </label>
        <p className="text-sm text-[var(--mut)]" aria-live="polite">
          {filteredProducts.length} de {products.length} productos
        </p>
      </div>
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
            {filteredProducts.map((product) => {
              const imageUrl =
                resolveProductImageUrl(product.image_url) ??
                (product.id === storefrontBuilderProductId
                  ? storefrontHeroImageUrl
                  : undefined);

              return (
                <tr key={product.id} className="border-t border-[var(--line)]">
                  <td className="flex items-center gap-3 px-4 py-3">
                    <div className="relative h-10 w-10 overflow-hidden rounded-lg">
                      {imageUrl && (
                        <Image
                          src={imageUrl}
                          alt=""
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <strong>{product.name}</strong>
                  </td>
                  <td>{product.categories?.name ?? "—"}</td>
                  <td>{formatCurrency(product.price)}</td>
                  <td>
                    <Badge
                      className={product.is_active ? "" : "bg-[var(--line)]"}
                    >
                      {product.is_active ? "Activo" : "Inactivo"}
                    </Badge>
                  </td>
                  <td>
                    <ProductActions
                      productId={product.id}
                      isActive={product.is_active}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {products.length === 0 ? (
          <p className="p-5 text-sm text-[var(--mut)]">
            No hay productos visibles para tu rol.
          </p>
        ) : filteredProducts.length === 0 ? (
          <p className="p-5 text-sm text-[var(--mut)]">
            No encontramos productos que coincidan con “{search}”.
          </p>
        ) : null}
      </div>
    </Card>
  );
}
