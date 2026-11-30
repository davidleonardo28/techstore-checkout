import { api } from "./client";
import type { Transaction, CreatedTransaction } from "../types/transaction";

interface CustomerData {
  fullName: string;
  email: string;
  phoneNumber: string;
}

interface TransactionData {
  productId: number;
  customerId: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryDepartment: string;
}

interface PaymentData {
  cardToken: string;
  installments: number;
  acceptanceToken: string;
  personalAuthToken: string;
}

export async function createCustomer(customer: CustomerData) {
  const { data } = await api.post<{ customerId: string }>(
    "/customers",
    customer,
  );

  return data.customerId;
}

export async function createTransaction(transaction: TransactionData) {
  const { data } = await api.post<CreatedTransaction>(
    "/transactions",
    transaction,
  );

  return data;
}

export async function processPayment(
  id: string,
  accessToken: string,
  payment: PaymentData,
) {
  const { data } = await api.post<Transaction>(
    `/transactions/${id}/pay`,
    payment,
    {
      headers: {
        "x-checkout-token": accessToken,
      },
    },
  );

  return data;
}

export async function getTransaction(id: string, accessToken: string) {
  const { data } = await api.get<Transaction>(`/transactions/${id}`, {
    headers: {
      "x-checkout-token": accessToken,
    },
  });

  return data;
}
