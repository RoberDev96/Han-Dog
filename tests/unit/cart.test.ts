import { beforeEach, describe, expect, it } from "vitest";
import type { CartItem } from "@/types";
import { useCart } from "@/stores/cart";

const firstItem: CartItem = {
  uid: "cart-item-1",
  productId: "10000000-0000-4000-8000-000000000001",
  name: "Corn Dog",
  unitPrice: 4200,
  basePrice: 4200,
  quantity: 2,
  selectedOptions: [],
};

const secondItem: CartItem = {
  ...firstItem,
  uid: "cart-item-2",
  productId: "10000000-0000-4000-8000-000000000002",
  name: "Agua",
  unitPrice: 1500,
  basePrice: 1500,
  quantity: 1,
};

describe("cart store", () => {
  beforeEach(() => {
    useCart.persist.clearStorage();
    useCart.setState({ items: [] });
  });

  it("adds items and calculates their total and count", () => {
    useCart.getState().addItem(firstItem);
    useCart.getState().addItem(secondItem);

    expect(useCart.getState().count()).toBe(3);
    expect(useCart.getState().total()).toBe(9900);
  });

  it("removes an item from the total", () => {
    useCart.getState().addItem(firstItem);
    useCart.getState().addItem(secondItem);

    useCart.getState().removeItem(firstItem.uid);

    expect(useCart.getState().items).toEqual([secondItem]);
    expect(useCart.getState().total()).toBe(1500);
  });

  it("updates quantities and removes items when quantity reaches zero", () => {
    useCart.getState().addItem(firstItem);
    useCart.getState().updateQuantity(firstItem.uid, 3);
    expect(useCart.getState().total()).toBe(12600);

    useCart.getState().updateQuantity(firstItem.uid, 0);
    expect(useCart.getState().items).toEqual([]);
  });

  it("clears every item", () => {
    useCart.getState().addItem(firstItem);
    useCart.getState().addItem(secondItem);

    useCart.getState().clear();

    expect(useCart.getState().items).toEqual([]);
    expect(useCart.getState().total()).toBe(0);
  });

  it("drops invalid stored items and caps restored quantities at 50", async () => {
    const migrate = useCart.persist.getOptions().migrate;
    expect(migrate).toBeDefined();

    const migrated = await migrate?.(
      {
        items: [
          { ...firstItem, quantity: 75 },
          { ...firstItem, uid: "invalid-product", productId: "invalid" },
        ],
      },
      0,
    );

    expect(migrated).toEqual({
      items: [{ ...firstItem, quantity: 50 }],
    });
  });
});
