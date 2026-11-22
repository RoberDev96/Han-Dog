import { ProductList } from "@/components/store/ProductList";
import { BottomBar } from "@/components/store/BottomBar";
import { createClient } from "@/lib/supabase/server";
import {
  mapDbCategory,
  mapDbProduct,
  type ProductWithOptions,
} from "@/lib/mappers";

export const instant = false;

export default async function Home() {
  const supabase = await createClient();
  const [categoryResult, productResult, settingsResult] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order"),
    supabase
      .from("products")
      .select("*, option_groups(*, option_items(*))")
      .eq("is_active", true)
      .order("sort_order"),
    supabase.from("store_settings").select("is_open").eq("id", 1).single(),
  ]);
  if (categoryResult.error)
    throw new Error(
      `Could not load categories: ${categoryResult.error.message}`,
    );
  if (productResult.error)
    throw new Error(`Could not load products: ${productResult.error.message}`);
  if (settingsResult.error)
    throw new Error(
      `Could not load store status: ${settingsResult.error.message}`,
    );

  const products = (productResult.data as ProductWithOptions[]).map(
    mapDbProduct,
  );
  return (
    <>
      <ProductList
        categories={categoryResult.data.map(mapDbCategory)}
        products={products}
        isOpen={settingsResult.data.is_open}
      />
      <BottomBar />
    </>
  );
}
