import { describe, it, expect } from "@jest/globals";

import reducer, {
  selectProduct,
  savePayment,
  resetCheckout,
} from "./checkoutSlice";

import type { Product } from "../types/product";
import type { CreatedTransaction } from "../types/transaction";

describe("checkoutSlice", () => {
  const product: Product = {
    id: 3,
    name: "Wireless Mouse",
    description: "Ergonomic wireless mouse",
    priceInCents: 7990000,
    stock: 14,
    imageUrl: "/images/mouse.webp",
  };

  const payment: CreatedTransaction = {
    id: "transaction-1",
    reference: "reference-1",
    productId: 3,
    productAmount: 7990000,
    baseFee: 250000,
    deliveryFee: 800000,
    totalAmount: 9040000,
    currency: "COP",
    status: "APPROVED",
    providerTransactionId: "payment-1",
    paymentStarted: true,
    accessToken: "test-token",
  };

  it("should select a product", () => {
    const state = reducer(undefined, selectProduct(product));

    expect(state.selectedProduct).toEqual(product);
  });

  it("should save payment information", () => {
    const state = reducer(undefined, savePayment(payment));

    expect(state.activePayment).toEqual(payment);
  });

  it("should reset checkout", () => {
    const state = reducer(
      {
        selectedProduct: product,
        activePayment: payment,
      },
      resetCheckout(),
    );

    expect(state.selectedProduct).toBeNull();
    expect(state.activePayment).toBeNull();
  });
});
