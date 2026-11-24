import type { Database } from "@/types/database";

export type { Json, Database } from "@/types/database";
export type CategoryRow = Database["public"]["Tables"]["categories"]["Row"];
export type ProductRow = Database["public"]["Tables"]["products"]["Row"];
export type OptionGroupRow =
  Database["public"]["Tables"]["option_groups"]["Row"];
export type OptionItemRow = Database["public"]["Tables"]["option_items"]["Row"];
export type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItemRow = Database["public"]["Tables"]["order_items"]["Row"];
export type StoreSettingsRow =
  Database["public"]["Tables"]["store_settings"]["Row"];
export type AdminUserRow = Database["public"]["Tables"]["admin_users"]["Row"];

export type Category = {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
};

export type OptionItem = {
  id: string;
  name: string;
  priceDelta: number;
  isActive: boolean;
};
export type OptionGroup = {
  id: string;
  name: string;
  selectionType: "single" | "multiple";
  isRequired: boolean;
  minSelections: number;
  maxSelections: number;
  items: OptionItem[];
};

export type Product = {
  id: string;
  categoryId: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  isActive: boolean;
  isFeatured: boolean;
  optionGroups: OptionGroup[];
};

export type SelectedOption = {
  groupId: string;
  groupName: string;
  itemId: string;
  name: string;
  priceDelta: number;
};
export type CartItem = {
  uid: string;
  productId: string;
  name: string;
  imageUrl?: string;
  unitPrice: number;
  basePrice: number;
  quantity: number;
  selectedOptions: SelectedOption[];
  notes?: string;
};

export type OrderStatus = Database["public"]["Enums"]["order_status"];
export type PaymentMethod = Database["public"]["Enums"]["payment_method"];

export type Order = {
  id: string;
  orderNumber: number;
  customerName: string;
  customerPhone: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  pickupMinutes: number | null;
  subtotal: number;
  total: number;
  notes?: string;
  createdAt: string;
  order_items: OrderItemRow[];
  items: {
    productName: string;
    unitPrice: number;
    quantity: number;
    options: string[];
    notes?: string;
  }[];
};

export type StoreSettings = {
  storeName: string;
  isOpen: boolean;
  paymentCash: boolean;
  paymentTransfer: boolean;
  transferAlias: string;
  whatsapp: string;
};
