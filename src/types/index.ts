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
  unitPrice: number;
  basePrice: number;
  quantity: number;
  selectedOptions: SelectedOption[];
  notes?: string;
};

export type OrderStatus =
  "pending" | "confirmed" | "preparing" | "ready" | "delivered" | "cancelled";
export type PaymentMethod = "cash" | "transfer" | "card";

export type Order = {
  id: string;
  orderNumber: number;
  customerName: string;
  customerPhone: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  subtotal: number;
  total: number;
  notes?: string;
  pickupAt?: string;
  createdAt: string;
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
