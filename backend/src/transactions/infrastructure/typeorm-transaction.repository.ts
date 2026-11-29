import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { TransactionEntity } from './transaction.entity';
import { ProductEntity } from '../../products/infrastructure/product.entity';
import { CustomerEntity } from '../../customers/infrastructure/customer.entity';
import { DeliveryEntity } from '../../deliveries/infrastructure/delivery.entity';
import { TransactionRepository } from '../domain/transaction.repository';
import {
  NewTransaction,
  Transaction,
  PaymentStart,
} from '../domain/transaction';
import { TransactionStatus } from '../domain/transaction-status';
import { PaymentResponse } from '../../payments/domain/payment.gateway';

@Injectable()
export class TypeOrmTransactionRepository implements TransactionRepository {
  constructor(
    @InjectRepository(TransactionEntity)
    private readonly repository: Repository<TransactionEntity>,
  ) {}

  async findProduct(id: number) {
    const product = await this.repository.manager.findOneBy(ProductEntity, {
      id,
    });

    if (!product) return null;

    return {
      priceInCents: product.priceInCents,
      stock: product.stock,
    };
  }

  async customerExists(id: string): Promise<boolean> {
    return this.repository.manager.existsBy(CustomerEntity, { id });
  }

  async create(data: NewTransaction): Promise<Transaction> {
    const entity = this.repository.create({
      ...data,
      currency: 'COP',
      status: TransactionStatus.PENDING,
    });

    const saved = await this.repository.save(entity);

    return this.toDomain(saved);
  }

  async findById(id: string, tokenHash: string) {
    const transaction = await this.repository.findOneBy({
      id,
      accessTokenHash: tokenHash,
    });

    return transaction ? this.toDomain(transaction) : null;
  }
  private toDomain(entity: TransactionEntity): Transaction {
    return {
      id: entity.id,
      reference: entity.reference,
      productId: entity.productId,
      productAmount: entity.productAmount,
      baseFee: entity.baseFee,
      deliveryFee: entity.deliveryFee,
      totalAmount: entity.totalAmount,
      currency: entity.currency,
      status: entity.status,
      providerTransactionId: entity.providerTransactionId,
      paymentStarted: Boolean(entity.paymentStartedAt),
    };
  }

  async startPayment(id: string, tokenHash: string): Promise<PaymentStart> {
    return this.repository.manager.transaction(async (manager) => {
      const transaction = await manager.findOne(TransactionEntity, {
        where: { id, accessTokenHash: tokenHash },
        lock: { mode: 'pessimistic_write' },
      });

      if (!transaction) {
        return { status: 'NOT_FOUND' };
      }

      if (
        transaction.paymentStartedAt ||
        transaction.status !== TransactionStatus.PENDING
      ) {
        return {
          status: 'ALREADY_STARTED',
          transaction: this.toDomain(transaction),
        };
      }

      const customer = await manager.findOneByOrFail(CustomerEntity, {
        id: transaction.customerId,
      });

      const result = await manager.decrement(
        ProductEntity,
        { id: transaction.productId, stock: MoreThan(0) },
        'stock',
        1,
      );

      if (!result.affected) {
        return { status: 'NO_STOCK' };
      }

      transaction.stockReserved = true;
      transaction.paymentStartedAt = new Date();

      await manager.save(transaction);

      return {
        status: 'READY',
        transaction: this.toDomain(transaction),
        email: customer.email,
      };
    });
  }

  async finishPayment(id: string, payment: PaymentResponse) {
    return this.repository.manager.transaction(async (manager) => {
      const transaction = await manager.findOneOrFail(TransactionEntity, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });

      if (
        !payment.id ||
        payment.reference !== transaction.reference ||
        payment.amount_in_cents !== transaction.totalAmount ||
        payment.currency !== transaction.currency ||
        (transaction.providerTransactionId &&
          transaction.providerTransactionId !== payment.id)
      ) {
        throw new Error('Payment data does not match');
      }

      if (transaction.status !== TransactionStatus.PENDING) {
        return this.toDomain(transaction);
      }

      if (!transaction.stockReserved) {
        throw new Error('Stock was not reserved');
      }

      const status = Object.values(TransactionStatus).find(
        (value) => value === payment.status,
      );

      if (!status) {
        throw new Error('Unknown payment status');
      }

      transaction.providerTransactionId = payment.id;
      transaction.status = status;

      if (status === TransactionStatus.APPROVED) {
        const delivery = manager.create(DeliveryEntity, {
          transactionId: transaction.id,
          status: 'PENDING',
        });

        await manager.save(delivery);
        transaction.stockReserved = false;
      } else if (status !== TransactionStatus.PENDING) {
        await manager.increment(
          ProductEntity,
          { id: transaction.productId },
          'stock',
          1,
        );

        transaction.stockReserved = false;
      }

      await manager.save(transaction);

      return this.toDomain(transaction);
    });
  }

  async findDelivery(id: string, tokenHash: string) {
    const transaction = await this.repository.findOneBy({
      id,
      accessTokenHash: tokenHash,
    });

    if (!transaction) return null;

    const delivery = await this.repository.manager.findOneBy(DeliveryEntity, {
      transactionId: id,
    });

    if (!delivery) return null;

    return {
      id: delivery.id,
      transactionId: delivery.transactionId,
      status: delivery.status,
      address: transaction.deliveryAddress,
      city: transaction.deliveryCity,
      department: transaction.deliveryDepartment,
    };
  }

  async cancelPayment(id: string): Promise<void> {
    await this.repository.manager.transaction(async (manager) => {
      const transaction = await manager.findOneOrFail(TransactionEntity, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });

      if (
        transaction.status !== TransactionStatus.PENDING ||
        transaction.providerTransactionId ||
        !transaction.stockReserved
      ) {
        return;
      }

      await manager.increment(
        ProductEntity,
        { id: transaction.productId },
        'stock',
        1,
      );

      transaction.status = TransactionStatus.ERROR;
      transaction.stockReserved = false;

      await manager.save(transaction);
    });
  }
}
