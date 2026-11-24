import type {
  Category,
  CategoryRow,
  OptionGroupRow,
  OptionItemRow,
  Order,
  OrderItemRow,
  OrderRow,
  Product,
  ProductRow,
} from "@/types";
import { resolveProductImageUrl } from "@/lib/storefront-images";

type OptionGroupWithItems = OptionGroupRow & {
  option_items: OptionItemRow[];
};

export type ProductWithOptions = ProductRow & {
  option_groups: OptionGroupWithItems[];
};

export type OrderWithItems = OrderRow & {
  order_items: OrderItemRow[];
};

export function mapDbCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sortOrder: row.sort_order,
    isActive: row.is_active,
  };
}

export function mapDbProduct(row: ProductWithOptions): Product {
  return {
    id: row.id,
    categoryId: row.category_id,
    name: row.name,
    description: row.description ?? undefined,
    price: row.price,
    imageUrl: resolveProductImageUrl(row.image_url),
    isActive: row.is_active,
    isFeatured: row.is_featured,
    optionGroups: row.option_groups
      .filter((group) => group.is_active)
      .sort((left, right) => left.sort_order - right.sort_order)
      .map((group) => ({
        id: group.id,
        name: group.name,
        selectionType: group.selection_type,
        isRequired: group.is_required,
        minSelections: group.min_selections,
        maxSelections: group.max_selections,
        items: group.option_items
          .filter((item) => item.is_active)
          .sort((left, right) => left.sort_order - right.sort_order)
          .map((item) => ({
            id: item.id,
            name: item.name,
            priceDelta: item.price_delta,
            isActive: item.is_active,
          })),
      })),
  };
}

export function mapDbOrder(row: OrderWithItems): Order {
  return {
    id: row.id,
    orderNumber: row.daily_number,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    status: row.status,
    paymentMethod: row.payment_method,
    pickupMinutes: row.pickup_minutes,
    subtotal: row.subtotal,
    total: row.total,
    notes: row.notes ?? undefined,
    createdAt: row.created_at,
    order_items: row.order_items,
    items: row.order_items.map((item) => ({
      productName: item.product_name,
      unitPrice: item.unit_price,
      quantity: item.quantity,
      options: Array.isArray(item.options)
        ? item.options
            .map((option) =>
              typeof option === "object" && option !== null && "name" in option
                ? String(option.name)
                : "",
            )
            .filter(Boolean)
        : [],
      notes: item.notes ?? undefined,
    })),
  };
}
