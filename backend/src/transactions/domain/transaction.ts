import { TransactionStatus } from './transaction-status';

export interface Transaction {
  id: string;
  reference: string;
  productId: number;
  productAmount: number;
  baseFee: number;
  deliveryFee: number;
  totalAmount: number;
  currency: string;
  status: TransactionStatus;
  providerTransactionId: string | null;
  paymentStarted: boolean;
}

export interface NewTransaction {
  productId: number;
  customerId: string;
  reference: string;
  productAmount: number;
  baseFee: number;
  deliveryFee: number;
  totalAmount: number;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryDepartment: string;
  accessTokenHash: string;
}

export type PaymentStart =
  | {
      status: 'READY';
      transaction: Transaction;
      email: string;
    }
  | {
      status: 'ALREADY_STARTED';
      transaction: Transaction;
    }
  | {
      status: 'NOT_FOUND' | 'NO_STOCK';
    };
