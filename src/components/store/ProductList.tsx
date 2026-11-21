"use client";

import Image from "next/image";
import { useState } from "react";
import type { Category, Product, SelectedOption } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { useCart } from "@/stores/cart";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";

export function ProductList({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const addItem = useCart((state) => state.addItem);

  function closeProduct() {
    setActiveProduct(null);
    setSelected({});
    setQuantity(1);
    setNotes("");
  }

  function openProduct(product: Product) {
    setActiveProduct(product);
    setSelected({});
    setQuantity(1);
    setNotes("");
  }

  const selectedOptions: SelectedOption[] = activeProduct
    ? activeProduct.optionGroups.flatMap((group) =>
        (selected[group.id] ?? []).flatMap((itemId) => {
          const item = group.items.find((entry) => entry.id === itemId);
          return item
            ? [
                {
                  groupId: group.id,
                  groupName: group.name,
                  itemId: item.id,
                  name: item.name,
                  priceDelta: item.priceDelta,
                },
              ]
            : [];
        }),
      )
    : [];
  const unitPrice =
    (activeProduct?.price ?? 0) +
    selectedOptions.reduce((sum, option) => sum + option.priceDelta, 0);
  const isValid =
    activeProduct?.optionGroups.every((group) => {
      const count = selected[group.id]?.length ?? 0;
      return (
        count >=
          (group.isRequired
            ? Math.max(group.minSelections, 1)
            : group.minSelections) && count <= group.maxSelections
      );
    }) ?? false;

  function toggleOption(
    groupId: string,
    itemId: string,
    multiple: boolean,
    maximum: number,
  ) {
    setSelected((current) => {
      const currentItems = current[groupId] ?? [];
      if (!multiple) return { ...current, [groupId]: [itemId] };
      if (currentItems.includes(itemId)) {
        return {
          ...current,
          [groupId]: currentItems.filter((id) => id !== itemId),
        };
      }
      if (currentItems.length >= maximum) return current;
      return { ...current, [groupId]: [...currentItems, itemId] };
    });
  }

  function addProduct() {
    if (!activeProduct || !isValid) return;
    addItem({
      uid: crypto.randomUUID(),
      productId: activeProduct.id,
      name: activeProduct.name,
      unitPrice,
      basePrice: activeProduct.price,
      quantity,
      selectedOptions,
      notes: notes.trim() || undefined,
    });
    closeProduct();
  }

  return (
    <>
      <header className="relative h-[260px] overflow-hidden bg-[linear-gradient(90deg,rgba(26,18,16,.82),rgba(26,18,16,.12)),url('https://placehold.co/960x520/1a1210/e8372c/png?text=HAN+DOG')] bg-cover bg-center">
        <div className="absolute bottom-7 left-5 text-white">
          <p className="mb-2 inline-block rounded-full bg-[var(--yel)] px-3 py-1 text-xs font-extrabold text-[#1a1210]">
            Pedí y retirá
          </p>
          <h1 className="font-display text-5xl">Han Dog</h1>
        </div>
      </header>
      <nav
        className="sticky top-0 z-20 flex gap-2 overflow-x-auto border-b border-[var(--line)] bg-[var(--bg)] px-4 py-3"
        aria-label="Categorías"
      >
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() =>
              document
                .getElementById(category.slug)
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
            className="shrink-0 rounded-full border border-[var(--line)] bg-[var(--card)] px-4 py-2 text-sm font-extrabold"
          >
            {category.name}
          </button>
        ))}
      </nav>
      <main className="space-y-8 px-4 py-6">
        {categories.map((category) => (
          <section
            id={category.slug}
            key={category.id}
            className="scroll-mt-20"
          >
            <h2 className="mb-3 font-display text-2xl">{category.name}</h2>
            <div className="grid gap-3">
              {products
                .filter((product) => product.categoryId === category.id)
                .map((product) => (
                  <button
                    type="button"
                    key={product.id}
                    onClick={() => openProduct(product)}
                    className="flex overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--card)] text-left shadow-sm"
                  >
                    {product.imageUrl && (
                      <span className="relative h-28 w-28 shrink-0">
                        <Image
                          src={product.imageUrl}
                          alt={product.name}
                          fill
                          sizes="112px"
                          className="object-cover"
                        />
                      </span>
                    )}
                    <span className="flex min-w-0 flex-1 flex-col p-3">
                      <strong>{product.name}</strong>
                      <span className="mt-1 line-clamp-2 text-xs text-[var(--mut)]">
                        {product.description}
                      </span>
                      <span className="mt-auto flex items-center justify-between pt-2">
                        <strong>{formatCurrency(product.price)}</strong>
                        <span className="rounded-full bg-[var(--red)] px-3 py-2 text-sm font-extrabold text-white">
                          + Agregar
                        </span>
                      </span>
                    </span>
                  </button>
                ))}
            </div>
          </section>
        ))}
      </main>

      <Modal
        open={Boolean(activeProduct)}
        onClose={closeProduct}
        title={activeProduct?.name ?? ""}
      >
        {activeProduct?.imageUrl && (
          <div className="relative mb-4 h-48 overflow-hidden rounded-2xl">
            <Image
              src={activeProduct.imageUrl}
              alt={activeProduct.name}
              fill
              className="object-cover"
            />
          </div>
        )}
        <p className="text-sm text-[var(--mut)]">
          {activeProduct?.description}
        </p>
        {activeProduct?.optionGroups.map((group) => (
          <fieldset className="mt-5" key={group.id}>
            <legend className="mb-2 text-sm font-extrabold">
              {group.name}
              {group.isRequired ? " · obligatorio" : ""}
              {group.selectionType === "multiple"
                ? ` · hasta ${group.maxSelections}`
                : ""}
            </legend>
            <div className="grid gap-2">
              {group.items
                .filter((item) => item.isActive)
                .map((item) => (
                  <label
                    key={item.id}
                    className="flex min-h-11 items-center justify-between rounded-xl border border-[var(--line)] px-3"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type={
                          group.selectionType === "single"
                            ? "radio"
                            : "checkbox"
                        }
                        name={group.id}
                        checked={(selected[group.id] ?? []).includes(item.id)}
                        onChange={() =>
                          toggleOption(
                            group.id,
                            item.id,
                            group.selectionType === "multiple",
                            group.maxSelections,
                          )
                        }
                      />
                      {item.name}
                    </span>
                    {item.priceDelta > 0 && (
                      <span className="text-sm font-bold">
                        +{formatCurrency(item.priceDelta)}
                      </span>
                    )}
                  </label>
                ))}
            </div>
          </fieldset>
        ))}
        <div className="mt-5">
          <Textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Notas para cocina"
            aria-label="Notas para cocina"
          />
        </div>
        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="flex items-center rounded-xl border border-[var(--line)]">
            <button
              type="button"
              className="h-11 w-11"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              aria-label="Quitar uno"
            >
              −
            </button>
            <span className="w-8 text-center font-extrabold">{quantity}</span>
            <button
              type="button"
              className="h-11 w-11"
              onClick={() => setQuantity((value) => value + 1)}
              aria-label="Agregar uno"
            >
              +
            </button>
          </div>
          <Button className="flex-1" disabled={!isValid} onClick={addProduct}>
            Agregar · {formatCurrency(unitPrice * quantity)}
          </Button>
        </div>
      </Modal>
    </>
  );
}
