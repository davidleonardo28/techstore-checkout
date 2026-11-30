import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "../types/product";
import type { CreatedTransaction } from "../types/transaction";

export interface CheckoutState {
  selectedProduct: Product | null;
  activePayment: CreatedTransaction | null;
}

const initialState: CheckoutState = {
  selectedProduct: null,
  activePayment: null,
};

const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    selectProduct(state, action: PayloadAction<Product>) {
      state.selectedProduct = action.payload;
    },
    savePayment(state, action: PayloadAction<CreatedTransaction>) {
      state.activePayment = action.payload;
    },
    resetCheckout(state) {
      state.selectedProduct = null;
      state.activePayment = null;
    },
  },
});

export const { selectProduct, savePayment, resetCheckout } =
  checkoutSlice.actions;

export default checkoutSlice.reducer;
