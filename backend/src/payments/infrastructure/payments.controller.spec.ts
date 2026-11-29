import { BadGatewayException } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentGateway } from '../domain/payment.gateway';

describe('PaymentsController', () => {
  let controller: PaymentsController;

  const gateway = {
    getAcceptance: jest.fn(),
    createPayment: jest.fn(),
    findPayment: jest.fn(),
  };

  beforeEach(() => {
    jest.resetAllMocks();
    controller = new PaymentsController(gateway as PaymentGateway);
  });

  it('should return acceptance tokens', async () => {
    const acceptance = {
      terms: {
        acceptance_token: 'terms-token',
        permalink: 'https://example.com/terms',
      },
      personalData: {
        acceptance_token: 'personal-token',
        permalink: 'https://example.com/privacy',
      },
    };

    gateway.getAcceptance.mockResolvedValue(acceptance);

    expect(await controller.getAcceptance()).toEqual(acceptance);
    expect(gateway.getAcceptance).toHaveBeenCalledTimes(1);
  });

  it('should return bad gateway when the provider fails', async () => {
    gateway.getAcceptance.mockRejectedValue(new Error('Connection failed'));

    await expect(controller.getAcceptance()).rejects.toThrow(
      BadGatewayException,
    );
  });
});
