import { ConfigService } from '@nestjs/config';
import { WompiPaymentGateway } from './wom-payment.gateway';
import { PaymentValidationError } from '../domain/payment.gateway';

jest.mock('@nestjs/config', () => ({
  ConfigService: jest.fn(),
}));

describe('WompiPaymentGateway', () => {
  let gateway: WompiPaymentGateway;

  const fetchMock = jest.fn();
  const originalFetch = global.fetch;

  const config = {
    getOrThrow: jest.fn(),
  };

  const values: Record<string, string> = {
    WOMPI_API_URL: 'https://api-sandbox.co.uat.wompi.dev/v1',
    WOMPI_PUBLIC_KEY: 'pub_stagtest_example',
    WOMPI_PRIVATE_KEY: 'prv_stagtest_example',
    WOMPI_INTEGRITY_SECRET: 'stagtest_integrity_example',
  };

  const payment = {
    reference: 'reference-1',
    amount: 17040000,
    currency: 'COP',
    email: 'test@example.com',
    cardToken: 'card-token',
    installments: 1,
    acceptanceToken: 'acceptance-token',
    personalAuthToken: 'personal-token',
  };

  beforeEach(() => {
    jest.resetAllMocks();

    global.fetch = fetchMock;

    config.getOrThrow.mockImplementation((key: string) => values[key]);

    gateway = new WompiPaymentGateway(config as unknown as ConfigService);
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('should retrieve acceptance tokens', async () => {
    const terms = {
      acceptance_token: 'acceptance-token',
      permalink: 'https://example.com/terms',
    };

    const personalData = {
      acceptance_token: 'personal-token',
      permalink: 'https://example.com/privacy',
    };

    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          presigned_acceptance: terms,
          presigned_personal_data_auth: personalData,
        },
      }),
    });

    const result = await gateway.getAcceptance();

    expect(result).toEqual({ terms, personalData });
  });

  it('should create a payment', async () => {
    const response = {
      id: 'payment-1',
      reference: payment.reference,
      status: 'APPROVED',
      amount_in_cents: payment.amount,
      currency: 'COP',
    };

    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ data: response }),
    });

    const result = await gateway.createPayment(payment);

    expect(result).toEqual(response);

    expect(fetchMock).toHaveBeenCalledWith(
      `${values.WOMPI_API_URL}/transactions`,
      expect.objectContaining({
        method: 'POST',
      }),
    );
  });

  it('should retrieve payment status', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          id: 'payment-1',
          status: 'APPROVED',
        },
      }),
    });

    const result = await gateway.findPayment('payment-1');

    expect(result.status).toBe('APPROVED');
  });

  it('should handle payment validation error', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 422,
      json: async () => ({
        error: {
          type: 'INPUT_VALIDATION_ERROR',
          messages: {
            acceptance_token: ['Invalid token'],
          },
        },
      }),
    });

    await expect(gateway.createPayment(payment)).rejects.toThrow(
      PaymentValidationError,
    );
  });
});
