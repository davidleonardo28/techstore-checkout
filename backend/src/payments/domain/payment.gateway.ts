export interface PaymentRequest {
  reference: string;
  amount: number;
  currency: string;
  email: string;
  cardToken: string;
  installments: number;
  acceptanceToken: string;
  personalAuthToken: string;
}

export interface PaymentResponse {
  id: string;
  reference: string;
  status: string;
  amount_in_cents: number;
  currency: string;
}

export interface Acceptance {
  acceptance_token: string;
  permalink: string;
}

export abstract class PaymentGateway {
  abstract getAcceptance(): Promise<{
    terms: Acceptance;
    personalData: Acceptance;
  }>;

  abstract createPayment(payment: PaymentRequest): Promise<PaymentResponse>;

  abstract findPayment(id: string): Promise<PaymentResponse>;
}

export class PaymentValidationError extends Error {
  constructor() {
    super('Payment validation failed');
    this.name = 'PaymentValidationError';
  }
}
