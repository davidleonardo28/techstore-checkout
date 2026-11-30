import { describe, it, expect, jest } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react';

import PaymentResult from './PaymentResult';
import type { Transaction } from '../types/transaction';

describe('PaymentResult', () => {
  const transaction: Transaction = {
    id: 'transaction-1',
    reference: 'reference-1',
    productId: 3,
    productAmount: 7990000,
    baseFee: 250000,
    deliveryFee: 800000,
    totalAmount: 9040000,
    currency: 'COP',
    status: 'APPROVED',
    providerTransactionId: 'payment-1',
    paymentStarted: true,
  };

  const props = {
    error: '',
    loading: false,
    formatPrice: (amount: number) => `$${amount / 100}`,
    onCheckStatus: jest.fn(),
    onClose: jest.fn(),
  };

  it('should display approved payment', () => {
    render(
      <PaymentResult
        {...props}
        result={transaction}
      />,
    );

    expect(
      screen.getByText('Payment approved'),
    ).toBeTruthy();
  });

  it('should display declined payment', () => {
    render(
      <PaymentResult
        {...props}
        result={{ ...transaction, status: 'DECLINED' }}
      />,
    );

    expect(
      screen.getByText('Payment declined'),
    ).toBeTruthy();
  });

  it('should check pending payment status', () => {
    render(
      <PaymentResult
        {...props}
        result={{ ...transaction, status: 'PENDING' }}
      />,
    );

    fireEvent.click(
      screen.getByText('Check payment status'),
    );

    expect(props.onCheckStatus).toHaveBeenCalled();
  });
});