"use client";

import Image from "next/image";
import { useRef, useState, type MouseEvent } from "react";
import type { OptionItem, Product } from "@/types";
import { cn, formatCurrency } from "@/lib/utils";
import {
  storefrontHeroImageUrl,
  storefrontLocalImageUrl,
} from "@/lib/storefront-images";
import { useCart } from "@/stores/cart";
import { Button } from "@/components/ui/Button";
import { CartSheet } from "@/components/store/CartSheet";
import { MapPin, MessageCircle } from "lucide-react";
import { HanDogLogo } from "@/components/store/HanDogLogo";
import {
  buildSelectedOptions,
  calculateProductPrice,
  canContinueSelection,
  getSelectedItem,
  getSelectedItems,
  toggleGroupSelection,
} from "@/lib/storefront/product-builder";

type Props = {
  product: Product;
  drinks: Product[];
  isOpen: boolean;
  whatsapp: string;
};

const stepCopy = [
  { title: "Elegí tu base", description: "Lo de adentro." },
  {
    title: "Elegí el rebozado",
    description: "La textura hace al corn dog.",
  },
  { title: "Sumá salsas", description: "Hasta 3. Opcional." },
  {
    title: "¿Algo para tomar?",
    description: "Opcional, va aparte a la bandeja.",
  },
] as const;

const optionDescriptions: Record<string, string> = {
  Salchicha: "Clásica y jugosa",
  Mozzarella: "Queso que estira",
  "Mitad y mitad": "Salchicha + mozzarella",
  Clásico: "Dorado y esponjoso",
  "Papa cubitos": "Con papa crocante",
  Crunchy: "Con cereal crocante",
  "Picante coreana": "Gochujang",
  Gaseosa: "Lata",
  Agua: "Sin gas",
  "Cerveza Stella": "Botella",
  Soju: "Botella · +18",
};

const optionColors: Record<string, string> = {
  Salchicha: "#c0392b",
  Mozzarella: "#f4d27a",
  "Mitad y mitad": "#e08a5b",
  Clásico: "#e3a640",
  "Papa cubitos": "#f0c768",
  Crunchy: "#c9742b",
  Mayonesa: "#ffffff",
  Ketchup: "#e8372c",
  Mostaza: "#f5c518",
  "Picante coreana": "#a31621",
  Gaseosa: "#d62828",
  Agua: "#4aa3df",
  "Cerveza Stella": "#2e7d32",
  Soju: "#f48fb1",
};

export function ProductBuilder({ product, drinks, isOpen, whatsapp }: Props) {
  const [cartOpen, setCartOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [selectedDrinkId, setSelectedDrinkId] = useState<string | null>(null);
  const [isFlying, setIsFlying] = useState(false);
  const trayRef = useRef<HTMLButtonElement>(null);
  const dogRef = useRef<HTMLDivElement>(null);
  const animationLockRef = useRef(false);
  const addItem = useCart((state) => state.addItem);
  const cartItems = useCart((state) => state.items);
  const cartTotal = useCart((state) => state.total());
  const group = product.optionGroups[step];
  const selectedDrink = drinks.find((drink) => drink.id === selectedDrinkId);
  const whatsappDigits = whatsapp.replace(/\D/g, "");
  const activeSelection = group ? (selected[group.id] ?? []) : [];
  const activeSelectionSet = new Set(activeSelection);
  const baseItem = getSelectedItem(product.optionGroups[0], selected);
  const coatingItem = getSelectedItem(product.optionGroups[1], selected);
  const sauceItems = getSelectedItems(product.optionGroups[2], selected);
  const selectedOptions = buildSelectedOptions(product, selected);
  const dogPrice = calculateProductPrice(product.price, selectedOptions);
  const hasBase = Boolean(baseItem);
  const selectedDogCount = cartItems
    .filter((item) => item.productId === product.id)
    .reduce((sum, item) => sum + item.quantity, 0);
  const previewTotal =
    cartTotal + (hasBase ? dogPrice + (selectedDrink?.price ?? 0) : 0);
  const dogCount = selectedDogCount + Number(hasBase);
  const isDrinkStep = step === stepCopy.length - 1;
  const canContinue = canContinueSelection(
    group,
    activeSelection.length,
    isDrinkStep,
  );
  const stepOptions = group?.items ?? [];

  function chooseOption(itemId: string) {
    if (!group) return;
    setSelected((current) => toggleGroupSelection(current, group, itemId));
  }

  function chooseDrink(drinkId: string) {
    setSelectedDrinkId((current) => (current === drinkId ? null : drinkId));
  }

  function flyToTray(from: HTMLElement | null, onLand: () => void) {
    const tray = trayRef.current;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!from || !tray || reduceMotion) {
      onLand();
      return;
    }

    const start = from.getBoundingClientRect();
    const end = tray.getBoundingClientRect();
    const size = 34;
    const x0 = start.left + start.width / 2 - size / 2;
    const y0 = start.top + start.height / 2 - size / 2;
    const dx = end.left + end.width / 2 - size / 2 - x0;
    const dy = end.top + end.height / 2 - size / 2 - y0;

    const fly = document.createElement("div");
    fly.textContent = "🌭";
    fly.setAttribute("aria-hidden", "true");
    fly.style.cssText = [
      "position:fixed",
      "z-index:60",
      `font-size:${size}px`,
      "line-height:1",
      "pointer-events:none",
      `left:${x0}px`,
      `top:${y0}px`,
    ].join(";");
    document.body.appendChild(fly);

    let landed = false;
    const land = () => {
      if (landed) return;
      landed = true;
      fly.remove();
      onLand();
      try {
        tray.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(1.25)", offset: 0.4 },
            { transform: "scale(1)" },
          ],
          { duration: 350, easing: "ease" },
        );
      } catch {
        // The cart update is already committed; the pulse is decorative.
      }
    };

    let flight: Animation;
    try {
      flight = fly.animate(
        [
          { transform: "translate(0, 0) scale(1) rotate(0deg)" },
          {
            transform: `translate(${dx}px, ${dy}px) scale(.4) rotate(280deg)`,
          },
        ],
        {
          duration: 700,
          easing: "cubic-bezier(.5,-.2,.6,1)",
          fill: "forwards",
        },
      );
    } catch {
      land();
      return;
    }
    flight.onfinish = land;
    flight.oncancel = land;
  }

  function addToTray(from: HTMLElement | null) {
    if (
      !isOpen ||
      !baseItem ||
      !coatingItem ||
      animationLockRef.current
    ) {
      return;
    }

    animationLockRef.current = true;
    setIsFlying(true);
    commitToTray();
    flyToTray(from, () => {
      animationLockRef.current = false;
      setIsFlying(false);
    });
  }

  function commitToTray() {
    if (!baseItem || !coatingItem) {
      animationLockRef.current = false;
      setIsFlying(false);
      return;
    }

    addItem({
      uid: crypto.randomUUID(),
      productId: product.id,
      name: product.name,
      imageUrl: product.imageUrl ?? storefrontHeroImageUrl,
      unitPrice: dogPrice,
      basePrice: product.price,
      quantity: 1,
      selectedOptions,
    });

    if (selectedDrink) {
      addItem({
        uid: crypto.randomUUID(),
        productId: selectedDrink.id,
        name: selectedDrink.name,
        imageUrl: selectedDrink.imageUrl,
        unitPrice: selectedDrink.price,
        basePrice: selectedDrink.price,
        quantity: 1,
        selectedOptions: [],
      });
    }

    setSelected({});
    setSelectedDrinkId(null);
    setStep(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function continueStep(event: MouseEvent<HTMLButtonElement>) {
    if (!canContinue || !isOpen) return;
    if (isDrinkStep) {
      const dog = dogRef.current;
      const dogVisible = dog ? dog.getBoundingClientRect().bottom > 0 : false;
      addToTray(dogVisible && dog ? dog : event.currentTarget);
      return;
    }
    setStep((current) => current + 1);
  }

  function stepPrice(item: OptionItem) {
    if (step === 0) return formatCurrency(product.price + item.priceDelta);
    return item.priceDelta > 0
      ? `+${formatCurrency(item.priceDelta)}`
      : "Incluido";
  }

  return (
    <>
      <header
        className="relative -ml-[calc((100vw-100%)/2)] flex h-75 w-screen items-end overflow-hidden bg-cover px-5 py-5 text-white"
        style={{
          backgroundImage: `linear-gradient(0deg, #1a1210 0%, #1a1210aa 25%, transparent 76%), url("${storefrontHeroImageUrl}")`,
          backgroundPosition: "center, center 48%",
        }}
      >
        <div className="absolute inset-x-0 top-5 px-5">
          <div className="mx-auto w-full max-w-148">
            <HanDogLogo />
          </div>
        </div>
        <div className="mx-auto w-full max-w-148">
          <span className="mb-3 inline-block rounded-full bg-(--yel) px-2.5 py-1.5 text-[10px] font-black tracking-[0.08em] text-[#1a1210]">
            PICK-UP · SIN FILA
          </span>
          <h1 className="font-display text-4xl text-white sm:text-5xl">
            HAN<span className="text-(--yel)">DOG</span>
            <br />
            Korean Street Food
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-148 px-4 pb-36">
        {!isOpen && (
          <p
            role="status"
            className="mt-4 rounded-xl bg-(--yel)/30 p-3 text-sm font-bold"
          >
            La tienda está cerrada y no puede recibir pedidos en este momento.
          </p>
        )}

        <div className="mb-3.5 mt-5 flex items-center gap-3.5">
          <div className="min-w-0 flex-1">
            <ol
              className="mb-3 flex list-none gap-1.5 p-0"
              aria-label="Pasos para armar tu corn dog"
            >
              {stepCopy.map((item, index) => (
                <li
                  key={item.title}
                  aria-current={index === step ? "step" : undefined}
                  aria-label={`Paso ${index + 1}: ${item.title}`}
                  className={cn(
                    "h-1.5 flex-1 rounded-full bg-(--line) transition-colors duration-400 motion-reduce:transition-none",
                    index <= step && "bg-(--red)",
                  )}
                />
              ))}
            </ol>
            <h2 className="m-[4px_0] font-display text-[22px]">
              {stepCopy[step].title}
            </h2>
            <p className="m-0 font-bold text-(--mut)">
              {stepCopy[step].description}
            </p>
          </div>
          <div
            ref={dogRef}
            className="flex min-w-22 flex-none flex-col items-center rounded-2xl bg-(--card) px-2.5 py-2 shadow-[0_2px_8px_#0001]"
          >
            <span className="mb-0.5 min-w-4.5 rounded-full bg-(--red) px-1.5 py-px text-center text-[11px] font-extrabold text-white">
              {dogCount}
            </span>
            <CornDogIllustration
              base={baseItem}
              coating={coatingItem}
              sauces={sauceItems}
            />
            <strong className="mt-1 font-display text-[13px] font-normal">
              {formatCurrency(previewTotal)}
            </strong>
          </div>
        </div>

        <div
          key={step}
          className="grid animate-[wizard-step-in_.4s_ease] gap-2.5 motion-reduce:animate-none"
        >
          {isDrinkStep
            ? drinks.map((drink) => (
              <BuilderOption
                key={drink.id}
                name={drink.name}
                description={optionDescriptions[drink.name] ?? ""}
                price={formatCurrency(drink.price)}
                color={optionColors[drink.name] ?? "#e8372c"}
                selected={selectedDrinkId === drink.id}
                disabled={!isOpen}
                onClick={() => chooseDrink(drink.id)}
              />
            ))
            : stepOptions.map((item) => (
              <BuilderOption
                key={item.id}
                name={item.name}
                description={optionDescriptions[item.name] ?? ""}
                price={stepPrice(item)}
                color={optionColors[item.name] ?? "#e8372c"}
                selected={activeSelectionSet.has(item.id)}
                disabled={!isOpen}
                onClick={() => chooseOption(item.id)}
              />
            ))}
        </div>

        <div className="mt-3.5 flex gap-2.5">
          <Button
            type="button"
            variant="secondary"
            className={cn("flex-[0.6]", step === 0 && "invisible")}
            disabled={step === 0}
            onClick={() => setStep((current) => Math.max(0, current - 1))}
          >
            Atrás
          </Button>
          <Button
            type="button"
            className="min-h-12 flex-1 rounded-2xl py-3.75 text-base"
            disabled={!isOpen || !canContinue || isFlying}
            onClick={continueStep}
          >
            {isDrinkStep ? "Crear pedido" : "Siguiente"}
          </Button>
        </div>

        <div className="relative my-6.5 h-52 overflow-hidden rounded-[20px] text-white">
          <Image
            src={storefrontLocalImageUrl}
            alt="Local Han Dog"
            fill
            sizes="(max-width: 592px) 100vw, 560px"
            className="object-cover"
          />
          <div className="absolute inset-0 flex flex-col justify-end gap-2 bg-linear-to-t from-black/85 via-black/35 to-transparent p-3.5">
            <strong className="font-display">Retiro en el local</strong>
            <span className="text-sm">
              Armá tu pedido y presentá la confirmación en el mostrador.
            </span>
            <div className="flex flex-wrap gap-2">
              <a
                href="https://www.google.com/maps/search/?api=1&query=Han+Dog+Argentina"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white/95 px-3 text-xs font-extrabold text-[#1a1210]"
              >
                <MapPin size={15} />
                Ver Ubicación
              </a>
              {whatsappDigits && (
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Contactar por WhatsApp"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#25D366] text-white"
                >
                  <MessageCircle size={17} />
                </a>
              )}
            </div>
          </div>
        </div>
      </main>

      <aside
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex items-end gap-2.5 px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom,0px))] text-(--ink)"
        aria-label="Resumen de la bandeja"
      >
        <div className="flex w-full items-end">
          <button
            ref={trayRef}
            type="button"
            className="pointer-events-auto ml-auto flex-none cursor-pointer rounded-2xl bg-(--yel) px-4.5 py-3 text-base font-extrabold text-[#1a1210] shadow-[0_4px_8px_#0004] active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-40"
            disabled={cartItems.length === 0}
            onClick={() => setCartOpen(true)}
          >
            Ver bandeja
          </button>
        </div>
      </aside>
      <CartSheet open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}

function BuilderOption({
  name,
  description,
  price,
  color,
  selected,
  disabled,
  onClick,
}: {
  name: string;
  description: string;
  price: string;
  color: string;
  selected: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between gap-2.5 rounded-2xl border-2 border-transparent bg-(--card) px-4 py-3.5 text-left text-(--ink) shadow-[0_2px_8px_#0001] transition-all duration-200 active:scale-[.97] disabled:cursor-not-allowed",
        selected &&
        "border-(--red) bg-[color-mix(in_srgb,var(--red)_10%,var(--card))]",
      )}
    >
      <span
        className="mr-0.5 h-6.5 w-6.5 flex-none rounded-full border-2 border-[#0002]"
        style={{ backgroundColor: color }}
      />
      <span className="grid flex-1 gap-0.5">
        <strong className="text-[17px] font-extrabold">{name}</strong>
        {description && (
          <span className="text-[13px] text-(--mut)">{description}</span>
        )}
      </span>
      <span className="whitespace-nowrap font-extrabold">{price}</span>
    </button>
  );
}

function CornDogIllustration({
  base,
  coating,
  sauces,
}: {
  base: OptionItem | null;
  coating: OptionItem | null;
  sauces: OptionItem[];
}) {
  const coatingIndex = coating
    ? ["Clásico", "Papa cubitos", "Crunchy"].indexOf(coating.name)
    : -1;

  return (
    <svg
      viewBox="0 0 96 210"
      aria-hidden="true"
      className="h-28.25 w-13 overflow-visible"
    >
      <rect x="45" y="60" width="6" height="146" rx="3" fill="#e9d3a8" />
      {base && (
        <g className="animate-[corn-dog-drop_320ms_cubic-bezier(0.18,0.75,0.35,1.15)] motion-reduce:animate-none">
          <rect
            x="26"
            y="20"
            width="44"
            height="130"
            rx="22"
            fill={optionColors[base.name] ?? "#c0392b"}
          />
        </g>
      )}
      {coating && (
        <g className="animate-[corn-dog-grow_320ms_ease-out] motion-reduce:animate-none">
          <rect
            x="22"
            y={base ? 16 : 40}
            width="52"
            height="138"
            rx="26"
            fill={optionColors[coating.name] ?? "#e3a640"}
            opacity="0.96"
          />
          {Array.from({ length: 26 }, (_, index) => {
            const x = 30 + ((index * 17) % 38);
            const y = 34 + ((index * 29) % 110);
            if (coatingIndex === 1) {
              return (
                <rect
                  key={index}
                  x={x}
                  y={y}
                  width="6"
                  height="6"
                  fill="#fff4b0"
                  transform={`rotate(${index * 23} ${x} ${y})`}
                />
              );
            }
            if (coatingIndex === 2) {
              return <circle key={index} cx={x} cy={y} r="3" fill="#7a3d12" />;
            }
            return <circle key={index} cx={x} cy={y} r="1.6" fill="#b87a1c" />;
          })}
        </g>
      )}
      {sauces.map((sauce, index) => (
        <path
          key={sauce.id}
          className="animate-[corn-dog-sauce_260ms_ease-out_both] motion-reduce:animate-none"
          d={`M28 ${46 + index * 30} q10 -14 20 0 t20 0 M28 ${58 + index * 30} q10 -14 20 0 t20 0`}
          fill="none"
          stroke={optionColors[sauce.name] ?? "#e8372c"}
          strokeWidth="5"
          strokeLinecap="round"
          style={
            sauce.name === "Mayonesa"
              ? { filter: "drop-shadow(0 0 1px #0006)" }
              : undefined
          }
        />
      ))}
    </svg>
  );
}
