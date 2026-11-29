import { Repository } from 'typeorm';
import { TypeOrmTransactionRepository } from './typeorm-transaction.repository';
import { TransactionEntity } from './transaction.entity';
import { TransactionStatus } from '../domain/transaction-status';
import { ProductEntity } from '../../products/infrastructure/product.entity';
import { DeliveryEntity } from '../../deliveries/infrastructure/delivery.entity';

jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => jest.fn(),
}));

describe('TypeOrmTransactionRepository', () => {
  let repository: TypeOrmTransactionRepository;

  const manager = {
    transaction: jest.fn(),
    findOne: jest.fn(),
    findOneOrFail: jest.fn(),
    findOneByOrFail: jest.fn(),
    decrement: jest.fn(),
    increment: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  let transaction: TransactionEntity;

  const payment = {
    id: 'payment-1',
    reference: 'reference-1',
    amount_in_cents: 17040000,
    currency: 'COP',
    status: 'APPROVED',
  };

  beforeEach(() => {
    jest.resetAllMocks();

    manager.transaction.mockImplementation((callback) => callback(manager));

    repository = new TypeOrmTransactionRepository({
      manager,
    } as unknown as Repository<TransactionEntity>);

    transaction = {
      id: 'transaction-1',
      reference: 'reference-1',
      productId: 1,
      customerId: 'customer-1',
      productAmount: 15990000,
      baseFee: 250000,
      deliveryFee: 800000,
      totalAmount: 17040000,
      currency: 'COP',
      status: TransactionStatus.PENDING,
      stockReserved: false,
      providerTransactionId: null,
      paymentStartedAt: null,
    } as TransactionEntity;
  });

  it('should reserve stock when payment starts', async () => {
    manager.findOne.mockResolvedValue(transaction);

    manager.findOneByOrFail.mockResolvedValue({
      email: 'test@example.com',
    });

    manager.decrement.mockResolvedValue({
      affected: 1,
    });

    const result = await repository.startPayment(transaction.id, 'token-hash');

    expect(result.status).toBe('READY');
    expect(transaction.stockReserved).toBe(true);
    expect(manager.decrement).toHaveBeenCalledTimes(1);
    expect(manager.save).toHaveBeenCalledWith(transaction);
  });

  it('should not reserve stock twice', async () => {
    transaction.paymentStartedAt = new Date();

    manager.findOne.mockResolvedValue(transaction);

    const result = await repository.startPayment(transaction.id, 'token-hash');

    expect(result.status).toBe('ALREADY_STARTED');
    expect(manager.decrement).not.toHaveBeenCalled();
  });

  it('should create delivery when payment is approved', async () => {
    transaction.stockReserved = true;

    manager.findOneOrFail.mockResolvedValue(transaction);

    manager.create.mockReturnValue({
      transactionId: transaction.id,
      status: 'PENDING',
    });

    const result = await repository.finishPayment(transaction.id, payment);

    expect(result.status).toBe(TransactionStatus.APPROVED);

    expect(manager.create).toHaveBeenCalledWith(DeliveryEntity, {
      transactionId: transaction.id,
      status: 'PENDING',
    });

    expect(manager.increment).not.toHaveBeenCalled();
  });

  it('should return stock when payment is declined', async () => {
    transaction.stockReserved = true;

    manager.findOneOrFail.mockResolvedValue(transaction);

    const result = await repository.finishPayment(transaction.id, {
      ...payment,
      status: 'DECLINED',
    });

    expect(result.status).toBe(TransactionStatus.DECLINED);

    expect(manager.increment).toHaveBeenCalledWith(
      ProductEntity,
      { id: 1 },
      'stock',
      1,
    );

    expect(manager.create).not.toHaveBeenCalled();
    expect(transaction.stockReserved).toBe(false);
  });

  it('should cancel payment when validation fails', async () => {
    transaction.stockReserved = true;

    manager.findOneOrFail.mockResolvedValue(transaction);

    await repository.cancelPayment(transaction.id);

    expect(transaction.status).toBe(TransactionStatus.ERROR);
    expect(transaction.stockReserved).toBe(false);
    expect(manager.increment).toHaveBeenCalledTimes(1);
    expect(manager.save).toHaveBeenCalledWith(transaction);
  });
});
