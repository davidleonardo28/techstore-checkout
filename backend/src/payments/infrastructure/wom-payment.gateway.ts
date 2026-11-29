import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import {
  Acceptance,
  PaymentGateway,
  PaymentRequest,
  PaymentResponse,
  PaymentValidationError,
} from '../domain/payment.gateway';

@Injectable()
export class WompiPaymentGateway implements PaymentGateway {
  private readonly baseUrl: string;
  private readonly publicKey: string;
  private readonly privateKey: string;
  private readonly integritySecret: string;

  constructor(config: ConfigService) {
    this.baseUrl = config.getOrThrow<string>('WOMPI_API_URL');
    this.publicKey = config.getOrThrow<string>('WOMPI_PUBLIC_KEY');
    this.privateKey = config.getOrThrow<string>('WOMPI_PRIVATE_KEY');
    this.integritySecret = config.getOrThrow<string>('WOMPI_INTEGRITY_SECRET');

    if (this.baseUrl !== 'https://api-sandbox.co.uat.wompi.dev/v1') {
      throw new Error('Only Sandbox UAT is allowed');
    }
  }

  async getAcceptance() {
    const data = await this.request<{
      presigned_acceptance: Acceptance;
      presigned_personal_data_auth: Acceptance;
    }>('/merchants/info', {
      headers: {
        'x-merchant-public-key': this.publicKey,
      },
    });

    return {
      terms: data.presigned_acceptance,
      personalData: data.presigned_personal_data_auth,
    };
  }

  async createPayment(payment: PaymentRequest) {
    const signature = this.generateSignature(payment);

    return this.request<PaymentResponse>('/transactions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.privateKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        reference: payment.reference,
        amount_in_cents: payment.amount,
        currency: payment.currency,
        customer_email: payment.email,
        acceptance_token: payment.acceptanceToken,
        accept_personal_auth: payment.personalAuthToken,
        signature,
        payment_method_type: 'CARD',
        payment_method: {
          type: 'CARD',
          token: payment.cardToken,
          installments: payment.installments,
        },
      }),
    });
  }

  async findPayment(id: string) {
    return this.request<PaymentResponse>(
      `/transactions/${encodeURIComponent(id)}`,
      {
        headers: {
          Authorization: `Bearer ${this.privateKey}`,
        },
      },
    );
  }

  private generateSignature(payment: PaymentRequest): string {
    const value = `${payment.reference}${payment.amount}${payment.currency}${this.integritySecret.trim()}`;

    // console.log('Signature validation:', {
    //   reference: payment.reference,
    //   amount: payment.amount,
    //   currency: payment.currency,
    //   integrityKeyValidPrefix: this.integritySecret.startsWith(
    //     'stagtest_integrity_',
    //   ),
    // });
    return createHash('sha256').update(value, 'utf8').digest('hex');
  }

  private async request<T>(path: string, options: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);

      const fields = Object.keys(errorBody?.error?.messages ?? {});

      console.error('Payment API error:', response.status, fields);

      const validationFields = [
        'signature',
        'acceptance_token',
        'accept_personal_auth',
      ];

      if (
        path === '/transactions' &&
        options.method === 'POST' &&
        response.status === 422 &&
        errorBody?.error?.type === 'INPUT_VALIDATION_ERROR' &&
        !errorBody?.data &&
        fields.length > 0 &&
        fields.every((field) => validationFields.includes(field))
      ) {
        throw new PaymentValidationError();
      }

      throw new Error(`Payment API error: ${response.status}`);
    }

    const result = (await response.json()) as { data: T };

    if (!result.data) {
      throw new Error('Invalid payment API response');
    }

    return result.data;
  }
}
