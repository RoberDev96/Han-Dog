"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { z } from "zod";
import type { CartItem } from "@/types";

const cartItemSchema = z.object({
  uid: z.string(),
  productId: z.string().uuid(),
  name: z.string(),
  imageUrl: z.string().optional(),
  unitPrice: z.number().finite().nonnegative(),
  basePrice: z.number().finite().nonnegative(),
  quantity: z.number().int().positive(),
  selectedOptions: z.array(
    z.object({
      groupId: z.string().uuid(),
      groupName: z.string(),
      itemId: z.string().uuid(),
      name: z.string(),
      priceDelta: z.number().finite().nonnegative(),
    }),
  ),
  notes: z.string().optional(),
});

type CartStore = {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  updateQuantity: (uid: string, quantity: number) => void;
  removeItem: (uid: string) => void;
  clear: () => void;
  count: () => number;
  total: () => number;
};

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => set((state) => ({ items: [...state.items, item] })),
      updateQuantity: (uid, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.uid !== uid)
              : state.items.map((item) =>
                  item.uid === uid ? { ...item, quantity } : item,
                ),
        })),
      removeItem: (uid) =>
        set((state) => ({
          items: state.items.filter((item) => item.uid !== uid),
        })),
      clear: () => set({ items: [] }),
      count: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
      total: () =>
        get().items.reduce(
          (sum, item) => sum + item.unitPrice * item.quantity,
          0,
        ),
    }),
    {
      name: "han-dog-cart",
      version: 1,
      skipHydration: true,
      migrate: (persistedState: unknown) => {
        const stored = z
          .object({ items: z.array(z.unknown()) })
          .safeParse(persistedState);
        if (!stored.success) return { items: [] };

        const items: CartItem[] = [];
        for (const candidate of stored.data.items) {
          const item = cartItemSchema.safeParse(candidate);
          if (item.success) {
            items.push({
              ...item.data,
              quantity: Math.min(item.data.quantity, 50),
            });
          }
        }
        return { items };
      },
    },
  ),
);
