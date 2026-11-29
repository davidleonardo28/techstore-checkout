import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { TransactionRepository } from '../domain/transaction.repository';
import { Transaction } from '../domain/transaction';
import {
  PaymentGateway,
  PaymentResponse,
  PaymentValidationError,
} from '../../payments/domain/payment.gateway';
import { TransactionStatus } from '../domain/transaction-status';

interface CreateTransaction {
  productId: number;
  customerId: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryDepartment: string;
}

interface PayTransaction {
  cardToken: string;
  installments: number;
  acceptanceToken: string;
  personalAuthToken: string;
}

type CreateResult =
  | {
      ok: true;
      transaction: Transaction;
      accessToken: string;
    }
  | {
      ok: false;
      reason: 'PRODUCT_NOT_FOUND' | 'NO_STOCK' | 'CUSTOMER_NOT_FOUND';
    };

export class TransactionsService {
  private readonly baseFee = 250000;
  private readonly deliveryFee = 800000;

  constructor(
    private readonly repository: TransactionRepository,
    private readonly paymentGateway: PaymentGateway,
  ) {}

  async create(data: CreateTransaction): Promise<CreateResult> {
    const product = await this.repository.findProduct(data.productId);

    if (!product) {
      return { ok: false, reason: 'PRODUCT_NOT_FOUND' };
    }

    if (product.stock <= 0) {
      return { ok: false, reason: 'NO_STOCK' };
    }

    const customerExists = await this.repository.customerExists(
      data.customerId,
    );

    if (!customerExists) {
      return { ok: false, reason: 'CUSTOMER_NOT_FOUND' };
    }

    const accessToken = randomBytes(32).toString('hex');

    const transaction = await this.repository.create({
      ...data,
      deliveryAddress: data.deliveryAddress.trim(),
      deliveryCity: data.deliveryCity.trim(),
      deliveryDepartment: data.deliveryDepartment.trim(),
      reference: randomUUID(),
      productAmount: product.priceInCents,
      baseFee: this.baseFee,
      deliveryFee: this.deliveryFee,
      totalAmount: product.priceInCents + this.baseFee + this.deliveryFee,
      accessTokenHash: this.hashToken(accessToken),
    });

    return { ok: true, transaction, accessToken };
  }

  async findById(id: string, accessToken: string) {
    const transaction = await this.repository.findById(
      id,
      this.hashToken(accessToken),
    );

    if (
      !transaction ||
      transaction.status !== TransactionStatus.PENDING ||
      !transaction.providerTransactionId
    ) {
      return transaction;
    }

    let payment: PaymentResponse;

    try {
      payment = await this.paymentGateway.findPayment(
        transaction.providerTransactionId,
      );
    } catch {
      return transaction;
    }

    return this.repository.finishPayment(id, payment);
  }

  findDelivery(id: string, token: string) {
    return this.repository.findDelivery(id, this.hashToken(token));
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  async pay(id: string, token: string, data: PayTransaction) {
    const result = await this.repository.startPayment(
      id,
      this.hashToken(token),
    );

    console.log('Start payment status:', result.status);

    if (result.status !== 'READY') {
      return result;
    }

    const transaction = result.transaction;
    let payment: PaymentResponse;

    try {
      payment = await this.paymentGateway.createPayment({
        reference: transaction.reference,
        amount: transaction.totalAmount,
        currency: transaction.currency,
        email: result.email,
        ...data,
      });
    } catch (error) {
      if (error instanceof PaymentValidationError) {
        await this.repository.cancelPayment(id);

        return {
          status: 'VALIDATION_ERROR' as const,
        };
      }

      console.error('Payment error:', error);

      return {
        status: 'PAYMENT_UNAVAILABLE' as const,
      };
    }

    const updated = await this.repository.finishPayment(id, payment);

    return {
      status: 'COMPLETED' as const,
      transaction: updated,
    };
  }
}
