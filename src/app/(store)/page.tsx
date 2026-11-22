import { ProductBuilder } from "@/components/store/ProductBuilder";
import { createClient } from "@/lib/supabase/server";
import { mapDbProduct, type ProductWithOptions } from "@/lib/mappers";
import { storefrontBuilderProductId } from "@/lib/constants";
import { connection } from "next/server";
import { Suspense } from "react";

export const instant = false;

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-[70vh] place-items-center text-sm text-[var(--mut)]">
          Cargando menú…
        </main>
      }
    >
      <StorefrontContent />
    </Suspense>
  );
}

async function StorefrontContent() {
  await connection();
  const supabase = await createClient();
  const [builderResult, drinksResult, settingsResult] = await Promise.all([
    supabase
      .from("products")
      .select("*, option_groups(*, option_items(*))")
      .eq("id", storefrontBuilderProductId)
      .eq("is_active", true)
      .maybeSingle(),
    supabase
      .from("products")
      .select("*, categories!inner(slug), option_groups(*, option_items(*))")
      .eq("categories.slug", "bebidas")
      .eq("is_active", true)
      .order("sort_order"),
    supabase
      .from("store_settings")
      .select("is_open, whatsapp")
      .eq("id", 1)
      .single(),
  ]);
  if (builderResult.error)
    throw new Error(
      `Could not load the corn dog builder: ${builderResult.error.message}`,
    );
  if (!builderResult.data)
    throw new Error(
      "The storefront builder is not configured. Apply migration 0010_reference_corn_dog_builder.sql.",
    );
  if (drinksResult.error)
    throw new Error(`Could not load drinks: ${drinksResult.error.message}`);
  if (settingsResult.error)
    throw new Error(
      `Could not load store status: ${settingsResult.error.message}`,
    );

  const builder = mapDbProduct(builderResult.data as ProductWithOptions);
  if (builder.optionGroups.length !== 3)
    throw new Error(
      "The corn dog builder needs active Base, Rebozado, and Salsas option groups.",
    );
  const drinks = (drinksResult.data as ProductWithOptions[]).map(mapDbProduct);
  return (
    <ProductBuilder
      product={builder}
      drinks={drinks}
      isOpen={settingsResult.data.is_open}
      whatsapp={settingsResult.data.whatsapp}
    />
  );
}
