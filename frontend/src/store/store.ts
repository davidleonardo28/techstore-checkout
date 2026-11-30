import { configureStore } from "@reduxjs/toolkit";
import checkoutReducer from "./checkoutSlice";
import type { CheckoutState } from "./checkoutSlice";

const storageKey = "techstore-checkout";

function loadCheckout(): CheckoutState | undefined {
  try {
    const saved = sessionStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : undefined;
  } catch {
    return undefined;
  }
}

const savedCheckout = loadCheckout();

export const store = configureStore({
  reducer: {
    checkout: checkoutReducer,
  },
  preloadedState: savedCheckout ? { checkout: savedCheckout } : undefined,
  devTools: false,
});

store.subscribe(() => {
  const checkout = store.getState().checkout;

  try {
    if (checkout.selectedProduct) {
      sessionStorage.setItem(storageKey, JSON.stringify(checkout));
    } else {
      sessionStorage.removeItem(storageKey);
    }
  } catch {
    return;
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
