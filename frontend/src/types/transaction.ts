export interface Transaction {
  id: string;
  reference: string;
  productId: number;
  productAmount: number;
  baseFee: number;
  deliveryFee: number;
  totalAmount: number;
  currency: string;
  status: "PENDING" | "APPROVED" | "DECLINED" | "ERROR" | "VOIDED";
  providerTransactionId: string | null;
  paymentStarted: boolean;
}

export interface CreatedTransaction extends Transaction {
  accessToken: string;
}
