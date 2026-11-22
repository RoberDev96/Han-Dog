"use client";

import Image from "next/image";
import { useState } from "react";
import { Check } from "lucide-react";
import type { Category, Product, SelectedOption } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { useCart } from "@/stores/cart";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";

export function ProductList({
  categories,
  products,
  isOpen,
}: {
  categories: Category[];
  products: Product[];
  isOpen: boolean;
}) {
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [step, setStep] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const addItem = useCart((state) => state.addItem);
  const optionGroups = activeProduct?.optionGroups ?? [];
  const currentGroup = optionGroups[step];
  const stepCount = Math.max(optionGroups.length, 1);
  const isLastStep = step >= optionGroups.length - 1;

  function closeProduct() {
    setActiveProduct(null);
    setSelected({});
    setStep(0);
    setQuantity(1);
    setNotes("");
  }

  function openProduct(product: Product) {
    setActiveProduct(product);
    setSelected({});
    setStep(0);
    setQuantity(1);
    setNotes("");
  }

  const selectedOptions: SelectedOption[] = activeProduct
    ? optionGroups.flatMap((group) =>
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
  const currentSelection = currentGroup
    ? (selected[currentGroup.id] ?? [])
    : [];
  const currentMinimum = currentGroup
    ? currentGroup.isRequired
      ? Math.max(currentGroup.minSelections, 1)
      : currentGroup.minSelections
    : 0;
  const canContinue =
    !currentGroup ||
    (currentSelection.length >= currentMinimum &&
      currentSelection.length <= currentGroup.maxSelections);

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
      imageUrl: activeProduct.imageUrl,
      unitPrice,
      basePrice: activeProduct.price,
      quantity,
      selectedOptions,
      notes: notes.trim() || undefined,
    });
    closeProduct();
  }

  function continueSelection() {
    if (!isLastStep) {
      setStep((currentStep) => currentStep + 1);
      return;
    }
    addProduct();
  }

  return (
    <>
      <header className="relative h-65 overflow-hidden bg-[linear-gradient(90deg,rgba(26,18,16,.82),rgba(26,18,16,.12)),url('https://placehold.co/960x520/1a1210/e8372c/png?text=HAN+DOG')] bg-cover bg-center">
        <div className="absolute bottom-7 left-5 text-white">
          <p className="mb-2 inline-block rounded-full bg-(--yel) px-3 py-1 text-xs font-extrabold text-[#1a1210]">
            Pedí y retirá
          </p>
          <h1 className="font-display text-5xl">Han Dog</h1>
        </div>
      </header>
      <nav
        className="sticky top-0 z-20 flex gap-2 overflow-x-auto border-b border-(--line) bg-(--bg) px-4 py-3"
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
            className="shrink-0 rounded-full border border-(--line) bg-(--card) px-4 py-2 text-sm font-extrabold"
          >
            {category.name}
          </button>
        ))}
      </nav>
      {!isOpen && (
        <p
          role="status"
          className="mx-4 mt-4 rounded-xl bg-(--yel)/30 p-3 text-sm font-bold"
        >
          La tienda está cerrada y no puede recibir pedidos en este momento.
        </p>
      )}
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
                    disabled={!isOpen}
                    aria-label={`${product.name}${isOpen ? "" : " (tienda cerrada)"}`}
                    className="flex overflow-hidden rounded-2xl border border-(--line) bg-(--card) text-left shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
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
                      <span className="mt-1 line-clamp-2 text-xs text-(--mut)">
                        {product.description}
                      </span>
                      <span className="mt-auto flex items-center justify-between pt-2">
                        <strong>{formatCurrency(product.price)}</strong>
                        <span className="rounded-full bg-(--red) px-3 py-2 text-sm font-extrabold text-white">
                          {isOpen ? "+ Agregar" : "Cerrado"}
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
        <p className="text-sm text-(--mut)">
          {activeProduct?.description}
        </p>
        <section className="mt-5" aria-label="Personalización del producto">
          <div className="mb-3 flex items-center justify-between text-xs font-extrabold text-[var(
          --mut)]">
            <span>
              Paso {step + 1} de {stepCount}
            </span>
            {currentGroup && (
              <span>
                {currentGroup.isRequired ? "Obligatorio" : "Opcional"}
                {currentGroup.selectionType === "multiple" &&
                  ` · hasta ${currentGroup.maxSelections}`}
              </span>
            )}
          </div>
          <div
            className="mb-5 flex gap-1.5"
            role="progressbar"
            aria-label={`Paso ${step + 1} de ${stepCount}`}
            aria-valuemin={1}
            aria-valuemax={stepCount}
            aria-valuenow={step + 1}
          >
            {Array.from({ length: stepCount }, (_, index) => (
              <span
                key={index}
                aria-hidden="true"
                className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                  index <= step ? "bg-(--red)" : "bg-(--line)"
                }`}
              />
            ))}
          </div>
          <div
            key={currentGroup?.id ?? "product-options"}
            className="wizard-step"
          >
            <h3 className="font-display text-xl">
              {currentGroup?.name ?? "Listo para agregar"}
            </h3>
            <p className="mb-4 mt-1 text-sm font-bold text-(--mut)">
              {currentGroup
                ? currentGroup.selectionType === "multiple"
                  ? `Elegí hasta ${currentGroup.maxSelections} opciones${currentMinimum ? ` · mínimo ${currentMinimum}` : ""}.`
                  : currentGroup.isRequired
                    ? "Elegí una opción para continuar."
                    : "Elegí una opción si querés personalizarlo."
                : "Este producto no tiene opciones adicionales."}
            </p>
            {currentGroup ? (
              currentGroup.items.length > 0 ? (
                <div
                  className="grid gap-2.5"
                  role={
                    currentGroup.selectionType === "single"
                      ? "radiogroup"
                      : "group"
                  }
                  aria-label={currentGroup.name}
                >
                  {currentGroup.items.map((item) => {
                    const isSelected = currentSelection.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() =>
                          toggleOption(
                            currentGroup.id,
                            item.id,
                            currentGroup.selectionType === "multiple",
                            currentGroup.maxSelections,
                          )
                        }
                        className={`flex min-h-17 w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left shadow-sm transition ${
                          isSelected
                            ? "border-(--red) bg-[color-mix(in_srgb,var(--red)_10%,var(--card))]"
                            : "border-transparent bg-(--card) hover:border-(--line)"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${
                            isSelected
                              ? "border-(--red) bg-(--red) text-white"
                              : "border-(--line)"
                          }`}
                        >
                          {isSelected && <Check size={14} strokeWidth={3} />}
                        </span>
                        <span className="min-w-0 flex-1 font-extrabold">
                          {item.name}
                        </span>
                        <span className="shrink-0 text-sm font-bold">
                          {item.priceDelta > 0
                            ? `+${formatCurrency(item.priceDelta)}`
                            : "Incluido"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="rounded-2xl border border-dashed border-(--line) p-4 text-sm text-(--mut)">
                  Este paso todavía no tiene opciones disponibles.
                </p>
              )
            ) : null}
          </div>
          {isLastStep && (
            <>
              <div className="mt-5">
                <Textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Notas para cocina"
                  aria-label="Notas para cocina"
                />
              </div>
              <div className="mt-4 flex items-center justify-between rounded-2xl border border-(--line) bg-(--card) px-3 py-2">
                <span className="text-sm font-extrabold">Cantidad</span>
                <div className="flex items-center rounded-xl border border-(--line)">
                  <button
                    type="button"
                    className="h-10 w-10"
                    onClick={() =>
                      setQuantity((value) => Math.max(1, value - 1))
                    }
                    aria-label="Quitar uno"
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-extrabold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    className="h-10 w-10"
                    disabled={quantity >= 50}
                    onClick={() => setQuantity((value) => value + 1)}
                    aria-label="Agregar uno"
                  >
                    +
                  </button>
                </div>
              </div>
            </>
          )}
          <div className="mt-4 flex gap-2.5">
            <Button
              type="button"
              variant="secondary"
              className={`flex-1 ${step === 0 ? "invisible" : ""}`}
              disabled={step === 0}
              onClick={() => setStep((currentStep) => currentStep - 1)}
            >
              Atrás
            </Button>
            <Button
              type="button"
              className="flex-1"
              disabled={!isOpen || !canContinue || (isLastStep && !isValid)}
              onClick={continueSelection}
            >
              {isLastStep
                ? `Agregar · ${formatCurrency(unitPrice * quantity)}`
                : "Siguiente"}
            </Button>
          </div>
        </section>
      </Modal>
    </>
  );
}
