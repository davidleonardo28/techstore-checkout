import { describe, it, expect, jest, beforeEach } from "@jest/globals";

import { selectProduct, resetCheckout } from "./checkoutSlice";

describe("Checkout store", () => {
  const storageKey = "techstore-checkout";

  const product = {
    id: 3,
    name: "Wireless Mouse",
    description: "Ergonomic wireless mouse",
    priceInCents: 7990000,
    stock: 14,
    imageUrl: "/images/mouse.webp",
  };

  beforeEach(() => {
    sessionStorage.clear();
    jest.resetModules();
  });

  it("should persist and clear checkout information", async () => {
    const { store } = await import("./store");

    store.dispatch(selectProduct(product));

    const saved = JSON.parse(sessionStorage.getItem(storageKey)!);

    expect(saved.selectedProduct).toEqual(product);

    store.dispatch(resetCheckout());

    expect(sessionStorage.getItem(storageKey)).toBeNull();
  });

  it("should recover checkout information", async () => {
    sessionStorage.setItem(
      storageKey,
      JSON.stringify({
        selectedProduct: product,
        activePayment: null,
      }),
    );

    const { store } = await import("./store");

    expect(store.getState().checkout.selectedProduct).toEqual(product);
  });

  it("should handle invalid stored information", async () => {
    sessionStorage.setItem(storageKey, "invalid-json");

    const { store } = await import("./store");

    expect(store.getState().checkout.selectedProduct).toBeNull();

    expect(store.getState().checkout.activePayment).toBeNull();
  });
});
