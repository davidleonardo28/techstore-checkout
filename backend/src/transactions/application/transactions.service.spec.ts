import { TransactionsService } from './transactions.service';
import { TransactionRepository } from '../domain/transaction.repository';
import { TransactionStatus } from '../domain/transaction-status';
import {
  PaymentGateway,
  PaymentValidationError,
} from '../../payments/domain/payment.gateway';

describe('TransactionsService', () => {
  let service: TransactionsService;

  const repository = {
    findProduct: jest.fn(),
    customerExists: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
    startPayment: jest.fn(),
    finishPayment: jest.fn(),
    findDelivery: jest.fn(),
    cancelPayment: jest.fn(),
  };

  const gateway = {
    getAcceptance: jest.fn(),
    createPayment: jest.fn(),
    findPayment: jest.fn(),
  };

  const transaction = {
    id: 'transaction-1',
    reference: 'reference-1',
    productId: 1,
    productAmount: 15990000,
    baseFee: 250000,
    deliveryFee: 800000,
    totalAmount: 17040000,
    currency: 'COP',
    status: TransactionStatus.PENDING,
    providerTransactionId: null,
    paymentStarted: false,
  };

  const customerData = {
    productId: 1,
    customerId: 'customer-1',
    deliveryAddress: 'Calle 100',
    deliveryCity: 'Bogota',
    deliveryDepartment: 'Bogota D.C.',
  };

  const paymentData = {
    cardToken: 'card-token',
    installments: 1,
    acceptanceToken: 'acceptance-token',
    personalAuthToken: 'personal-token',
  };

  const payment = {
    id: 'payment-1',
    reference: transaction.reference,
    status: 'APPROVED',
    amount_in_cents: transaction.totalAmount,
    currency: 'COP',
  };

  const approved = {
    ...transaction,
    status: TransactionStatus.APPROVED,
    providerTransactionId: 'payment-1',
    paymentStarted: true,
  };

  beforeEach(() => {
    jest.resetAllMocks();

    service = new TransactionsService(
      repository as TransactionRepository,
      gateway as PaymentGateway,
    );
  });

  it('should create a transaction', async () => {
    repository.findProduct.mockResolvedValue({
      priceInCents: 15990000,
      stock: 10,
    });

    repository.customerExists.mockResolvedValue(true);
    repository.create.mockResolvedValue(transaction);

    const result = await service.create(customerData);

    expect(result.ok).toBe(true);

    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        totalAmount: 17040000,
      }),
    );
  });

  it('should return error when product has no stock', async () => {
    repository.findProduct.mockResolvedValue({
      priceInCents: 15990000,
      stock: 0,
    });

    const result = await service.create(customerData);

    expect(result).toEqual({
      ok: false,
      reason: 'NO_STOCK',
    });
  });

  it('should process payment', async () => {
    repository.startPayment.mockResolvedValue({
      status: 'READY',
      transaction,
      email: 'test@example.com',
    });

    gateway.createPayment.mockResolvedValue(payment);
    repository.finishPayment.mockResolvedValue(approved);

    const result = await service.pay(
      transaction.id,
      'access-token',
      paymentData,
    );

    expect(result).toEqual({
      status: 'COMPLETED',
      transaction: approved,
    });
  });

  it('should not process payment twice', async () => {
    repository.startPayment.mockResolvedValue({
      status: 'ALREADY_STARTED',
      transaction: approved,
    });

    const result = await service.pay(
      transaction.id,
      'access-token',
      paymentData,
    );

    expect(result.status).toBe('ALREADY_STARTED');
    expect(gateway.createPayment).not.toHaveBeenCalled();
  });

  it('should cancel payment on validation error', async () => {
    repository.startPayment.mockResolvedValue({
      status: 'READY',
      transaction,
      email: 'test@example.com',
    });

    gateway.createPayment.mockRejectedValue(new PaymentValidationError());

    const result = await service.pay(
      transaction.id,
      'access-token',
      paymentData,
    );

    expect(result.status).toBe('VALIDATION_ERROR');
    expect(repository.cancelPayment).toHaveBeenCalledWith(transaction.id);
  });

  it('should handle payment connection error', async () => {
    repository.startPayment.mockResolvedValue({
      status: 'READY',
      transaction,
      email: 'test@example.com',
    });

    gateway.createPayment.mockRejectedValue(new Error('Connection failed'));

    const result = await service.pay(
      transaction.id,
      'access-token',
      paymentData,
    );

    expect(result.status).toBe('PAYMENT_UNAVAILABLE');
    expect(repository.cancelPayment).not.toHaveBeenCalled();
  });

  it('should update pending payment', async () => {
    repository.findById.mockResolvedValue({
      ...transaction,
      providerTransactionId: 'payment-1',
      paymentStarted: true,
    });

    gateway.findPayment.mockResolvedValue(payment);
    repository.finishPayment.mockResolvedValue(approved);

    const result = await service.findById(transaction.id, 'access-token');

    expect(result).toEqual(approved);
  });

  it('should find delivery', async () => {
    const delivery = {
      id: 'delivery-1',
      transactionId: transaction.id,
      status: 'PENDING',
    };

    repository.findDelivery.mockResolvedValue(delivery);

    const result = await service.findDelivery(transaction.id, 'access-token');

    expect(result).toEqual(delivery);
  });
});
