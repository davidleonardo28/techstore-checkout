import { NewTransaction, Transaction, PaymentStart } from './transaction';
import { PaymentResponse } from '../../payments/domain/payment.gateway';

export abstract class TransactionRepository {
  abstract findProduct(
    id: number,
  ): Promise<{ priceInCents: number; stock: number } | null>;

  abstract customerExists(id: string): Promise<boolean>;

  abstract create(data: NewTransaction): Promise<Transaction>;

  abstract findById(id: string, tokenHash: string): Promise<Transaction | null>;

  abstract startPayment(id: string, tokenHash: string): Promise<PaymentStart>;

  abstract finishPayment(
    id: string,
    payment: PaymentResponse,
  ): Promise<Transaction>;

  abstract findDelivery(
    id: string,
    tokenHash: string,
  ): Promise<{
    id: string;
    transactionId: string;
    status: string;
    address: string;
    city: string;
    department: string;
  } | null>;

  abstract cancelPayment(id: string): Promise<void>;
}
