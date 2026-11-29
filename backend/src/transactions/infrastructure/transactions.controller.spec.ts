import { TransactionsController } from './transactions.controller';
import { TransactionsService } from '../application/transactions.service';
import { NotFoundException, UnauthorizedException } from '@nestjs/common';

describe('TransactionsController', () => {
  let controller: TransactionsController;

  const service = {
    create: jest.fn(),
    findById: jest.fn(),
    pay: jest.fn(),
    findDelivery: jest.fn(),
  };

  const id = '021c022e-757b-4903-8128-0d80dae19752';
  const token = 'a'.repeat(64);

  const paymentData = {
    cardToken: 'card-token',
    installments: 1,
    acceptanceToken: 'acceptance-token',
    personalAuthToken: 'personal-token',
  };

  beforeEach(() => {
    jest.resetAllMocks();
    controller = new TransactionsController(
      service as unknown as TransactionsService,
    );
  });

  it('should create a transaction', async () => {
    const data = {
      productId: 1,
      customerId: '550e8400-e29b-41d4-a716-446655440000',
      deliveryAddress: 'Calle 100',
      deliveryCity: 'Bogota',
      deliveryDepartment: 'Bogota D.C.',
    };

    const transaction = { id, status: 'PENDING' };
    service.create.mockResolvedValue({
      ok: true,
      transaction,
      accessToken: token,
    });

    expect(await controller.create(data)).toEqual({
      ...transaction,
      accessToken: token,
    });
    expect(service.create).toHaveBeenCalledWith(data);
  });

  it('should return an already approved payment', async () => {
    const transaction = {
      id,
      status: 'APPROVED',
      providerTransactionId: 'payment-1',
    };
    service.pay.mockResolvedValue({
      status: 'ALREADY_STARTED',
      transaction,
    });

    expect(await controller.pay(id, paymentData, token)).toEqual(transaction);
    expect(service.pay).toHaveBeenCalledWith(id, token, paymentData);
  });

  it('should reject an invalid checkout token', async () => {
    await expect(
      controller.pay(id, paymentData, 'invalid-token'),
    ).rejects.toThrow(UnauthorizedException);
    expect(service.pay).not.toHaveBeenCalled();
  });

  it('should return not found when delivery does not exist', async () => {
    service.findDelivery.mockResolvedValue(null);

    await expect(controller.findDelivery(id, token)).rejects.toThrow(
      NotFoundException,
    );
    expect(service.findDelivery).toHaveBeenCalledWith(id, token);
  });
});
