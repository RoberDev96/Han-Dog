"use client";

import { useState } from "react";
import { formatCurrency } from "@/lib/utils";
import { useCart } from "@/stores/cart";
import { Button } from "@/components/ui/Button";

const steps = [
  {
    title: "Elegí tu base",
    subtitle: "Lo de adentro.",
    options: [
      {
        name: "Salchicha",
        detail: "Clásica y jugosa",
        price: 3800,
        color: "#c0392b",
      },
      {
        name: "Mozzarella",
        detail: "Queso que estira",
        price: 4200,
        color: "#f4d27a",
      },
      {
        name: "Mitad y mitad",
        detail: "Salchicha + mozzarella",
        price: 4800,
        color: "#e08a5b",
      },
    ],
  },
  {
    title: "Elegí el rebozado",
    subtitle: "La textura hace al corn dog.",
    options: [
      {
        name: "Clásico",
        detail: "Dorado y esponjoso",
        price: 0,
        color: "#e3a640",
      },
      {
        name: "Papa cubitos",
        detail: "Con papa crocante",
        price: 600,
        color: "#f0c768",
      },
      {
        name: "Crunchy",
        detail: "Con cereal crocante",
        price: 600,
        color: "#c9742b",
      },
    ],
  },
  {
    title: "Sumá salsas",
    subtitle: "Hasta 3. Opcional.",
    options: [
      { name: "Mayonesa", detail: "", price: 300, color: "#ffffff" },
      { name: "Ketchup", detail: "", price: 300, color: "#e8372c" },
      { name: "Mostaza", detail: "", price: 300, color: "#f5c518" },
      {
        name: "Picante coreana",
        detail: "Gochujang",
        price: 400,
        color: "#a31621",
      },
    ],
  },
  {
    title: "¿Algo para tomar?",
    subtitle: "Opcional, va aparte a la bandeja.",
    options: [
      { name: "Gaseosa", detail: "Lata", price: 1800, color: "#d62828" },
      { name: "Agua", detail: "Sin gas", price: 1500, color: "#4aa3df" },
      {
        name: "Cerveza Stella",
        detail: "Botella",
        price: 3500,
        color: "#2e7d32",
      },
      { name: "Soju", detail: "Botella · +18", price: 4500, color: "#f48fb1" },
    ],
  },
] as const;

export function Menu() {
  const [step, setStep] = useState(0);
  const [base, setBase] = useState<number | null>(null);
  const [coat, setCoat] = useState<number | null>(null);
  const [sauces, setSauces] = useState<number[]>([]);
  const [drinks, setDrinks] = useState<number[]>([]);
  const addItem = useCart((state) => state.addItem);
  const total = useCart((state) => state.total());
  const count = useCart((state) => state.count());

  const current = steps[step];
  const selected =
    step === 0 ? base : step === 1 ? coat : step === 2 ? sauces : drinks;
  const isSelected = (index: number) =>
    Array.isArray(selected) ? selected.includes(index) : selected === index;
  const livePrice =
    (base !== null ? steps[0].options[base].price : 0) +
    (coat !== null ? steps[1].options[coat].price : 0) +
    sauces.reduce((sum, index) => sum + steps[2].options[index].price, 0) +
    drinks.reduce((sum, index) => sum + steps[3].options[index].price, 0);

  function pick(index: number) {
    if (step === 0) setBase(index);
    if (step === 1) setCoat(index);
    if (step === 2)
      setSauces((currentSauces) =>
        currentSauces.includes(index)
          ? currentSauces.filter((item) => item !== index)
          : currentSauces.length < 3
            ? [...currentSauces, index]
            : [currentSauces[1], currentSauces[2], index],
      );
    if (step === 3)
      setDrinks((currentDrinks) =>
        currentDrinks.includes(index)
          ? currentDrinks.filter((item) => item !== index)
          : [index],
      );
  }

  function addToCart() {
    if (base === null || coat === null) return;
    const baseOption = steps[0].options[base];
    const coatOption = steps[1].options[coat];
    const sauceNames = sauces.map((index) => steps[2].options[index].name);
    const unitPrice =
      baseOption.price +
      coatOption.price +
      sauces.reduce((sum, index) => sum + steps[2].options[index].price, 0);
    addItem({
      uid: crypto.randomUUID(),
      productId: "corn-dog",
      name: `Corn dog ${coatOption.name}`,
      unitPrice,
      basePrice: baseOption.price,
      quantity: 1,
      selectedOptions: [
        {
          groupId: "base",
          groupName: "Base",
          itemId: String(base),
          name: baseOption.name,
          priceDelta: baseOption.price,
        },
        {
          groupId: "coat",
          groupName: "Rebozado",
          itemId: String(coat),
          name: coatOption.name,
          priceDelta: coatOption.price,
        },
        ...sauceNames.map((name, index) => ({
          groupId: "sauce",
          groupName: "Salsa",
          itemId: String(sauces[index]),
          name,
          priceDelta: steps[2].options[sauces[index]].price,
        })),
      ],
    });
    drinks.forEach((index) => {
      const drink = steps[3].options[index];
      addItem({
        uid: crypto.randomUUID(),
        productId: `drink-${index}`,
        name: drink.name,
        unitPrice: drink.price,
        basePrice: drink.price,
        quantity: 1,
        selectedOptions: [],
      });
    });
    setBase(null);
    setCoat(null);
    setSauces([]);
    setDrinks([]);
    setStep(0);
  }

  return (
    <div className="pb-32">
      <header className="relative h-[300px] overflow-hidden bg-[linear-gradient(0deg,#000c,#0000_70%),url('https://placehold.co/960x600/2a1812/e8372c/png?text=HAN+DOG')] bg-cover bg-center">
        <div className="absolute bottom-7 left-4 z-10 text-white">
          <span className="mb-2 inline-block rounded-full bg-[var(--pink)] px-3 py-1 text-xs font-extrabold">
            PICK-UP · SIN FILA
          </span>
          <h1 className="font-display text-[38px] leading-none">
            HAN<span className="text-[var(--yel)]">DOG</span>
            <br />
            Korean Street Food
          </h1>
        </div>
      </header>
      <main className="px-4">
        <section className="-mt-7 mb-3 flex items-center gap-3 rounded-[24px] bg-[var(--card)] p-3 shadow-[0_10px_30px_rgba(0,0,0,.12)]">
          <svg
            viewBox="0 0 96 210"
            className="h-[210px] w-24 shrink-0 overflow-visible"
            aria-label="Vista previa del corn dog"
          >
            <rect x="45" y="60" width="6" height="146" rx="3" fill="#e9d3a8" />
            {base !== null && (
              <rect
                x="26"
                y="20"
                width="44"
                height="130"
                rx="22"
                fill={steps[0].options[base].color}
              />
            )}
            {coat !== null && (
              <g>
                <rect
                  x="22"
                  y={base !== null ? 16 : 40}
                  width="52"
                  height="138"
                  rx="26"
                  fill={steps[1].options[coat].color}
                  opacity=".96"
                />
                {coat === 1 &&
                  Array.from({ length: 12 }).map((_, index) => (
                    <rect
                      key={index}
                      x={30 + ((index * 17) % 38)}
                      y={34 + ((index * 29) % 110)}
                      width="6"
                      height="6"
                      fill="#fff4b0"
                    />
                  ))}
              </g>
            )}
            {sauces.map((index, position) => (
              <path
                key={index}
                d={`M28 ${46 + position * 30} q10 -14 20 0 t20 0`}
                fill="none"
                stroke={steps[2].options[index].color}
                strokeWidth="5"
                strokeLinecap="round"
              />
            ))}
          </svg>
          <div className="min-w-0 flex-1">
            <span className="text-xs font-bold text-[var(--mut)]">
              Tu pedido
            </span>
            <h2 className="mt-1 text-xl font-extrabold">
              {base !== null ? steps[0].options[base].name : "Elegí tu base"}
            </h2>
            <div className="mt-2 flex flex-wrap gap-1">
              {coat !== null && (
                <span className="rounded-full bg-[var(--yel)] px-2 py-1 text-xs font-extrabold text-[#1a1210]">
                  {steps[1].options[coat].name}
                </span>
              )}{" "}
              {sauces.map((index) => (
                <span
                  key={index}
                  className="rounded-full bg-[var(--pink)] px-2 py-1 text-xs font-extrabold text-white"
                >
                  {steps[2].options[index].name}
                </span>
              ))}
            </div>
          </div>
        </section>
        <div className="my-5 flex gap-1.5">
          {steps.map((_, index) => (
            <i
              key={index}
              className={`h-1.5 flex-1 rounded-full ${index <= step ? "bg-[var(--red)]" : "bg-[var(--line)]"}`}
            />
          ))}
        </div>
        <h2 className="font-display text-[22px]">{current.title}</h2>
        <p className="mb-3 mt-1 text-sm font-bold text-[var(--mut)]">
          {current.subtitle}
        </p>
        <div className="grid gap-2.5">
          {current.options.map((option, index) => (
            <button
              key={option.name}
              onClick={() => pick(index)}
              className={`flex min-h-[72px] w-full items-center gap-3 rounded-2xl border-2 p-3 text-left shadow-sm transition active:scale-[0.98] ${isSelected(index) ? "border-[var(--red)] bg-[color-mix(in_srgb,var(--red)_10%,var(--card))]" : "border-transparent bg-[var(--card)]"}`}
            >
              <span
                className="h-7 w-7 shrink-0 rounded-full border-2 border-black/10"
                style={{ background: option.color }}
              />
              <span className="min-w-0 flex-1">
                <b className="block text-[17px]">{option.name}</b>
                {option.detail && (
                  <span className="block text-xs text-[var(--mut)]">
                    {option.detail}
                  </span>
                )}
              </span>
              <em className="text-sm font-extrabold not-italic">
                {option.price ? `+${formatCurrency(option.price)}` : "Incluido"}
              </em>
            </button>
          ))}
        </div>
        <div className="mt-4 flex gap-2.5">
          <button
            onClick={() => setStep((value) => Math.max(0, value - 1))}
            className={`h-14 flex-[.6] rounded-2xl bg-[var(--card)] font-extrabold shadow-sm ${step === 0 ? "invisible" : ""}`}
          >
            Atrás
          </button>
          <Button
            className="h-14 flex-1"
            disabled={step < 2 && (step === 0 ? base === null : coat === null)}
            onClick={() =>
              step < 3 ? setStep((value) => value + 1) : addToCart()
            }
          >
            {step === 3 ? "Agregar a la bandeja" : "Siguiente"}
          </Button>
        </div>
      </main>
      <div className="fixed bottom-0 left-1/2 z-30 flex w-full max-w-[560px] -translate-x-1/2 items-end gap-2 px-4 pb-[calc(10px+env(safe-area-inset-bottom))] pt-2">
        <div className="flex flex-col items-center">
          <span className="mb-1 min-w-5 rounded-full bg-[var(--red)] px-1.5 text-center text-xs font-extrabold text-white">
            {count}
          </span>
          <span className="text-3xl drop-shadow">🌭</span>
        </div>
        <div className="pb-2 font-display text-[15px]">
          {formatCurrency(total + livePrice)}
        </div>
        <Button
          disabled={count === 0}
          className="ml-auto h-12 shrink-0 bg-[var(--yel)] text-[var(--ink)]"
          onClick={() => (window.location.href = "/carrito")}
        >
          Ver bandeja
        </Button>
      </div>
    </div>
  );
}
