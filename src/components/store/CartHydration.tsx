"use client";

import { useEffect } from "react";
import { useCart } from "@/stores/cart";

export function CartHydration() {
  useEffect(() => {
    if (!useCart.persist.hasHydrated()) {
      void useCart.persist.rehydrate();
    }
  }, []);

  return null;
}
