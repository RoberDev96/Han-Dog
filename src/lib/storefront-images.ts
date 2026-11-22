const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");

if (!supabaseUrl) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL must be configured.");
}

const productsBucketUrl = `${supabaseUrl}/storage/v1/object/public/products`;

export const storefrontHeroImageUrl =
  `${productsBucketUrl}/storefront/han-dog-hero.jpg`;
export const storefrontLocalImageUrl =
  `${productsBucketUrl}/storefront/han-dog-local.jpg`;

export function resolveProductImageUrl(
  imageUrl: string | null | undefined,
): string | undefined {
  if (!imageUrl) return undefined;
  if (imageUrl === "/han-dog-hero.jpg") return storefrontHeroImageUrl;
  return imageUrl;
}
