import { describe, it, expect, jest } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react';
import PaymentSummary from './PaymentSummary';

describe('PaymentSummary', () => {
  const props = {
    productAmount: 7990000,
    baseFee: 250000,
    deliveryFee: 800000,
    total: 9040000,
    cardBrand: 'VISA',
    lastFour: '4242',
    fullName: 'David Barrera',
    deliveryAddress: 'Calle 100 # 15-20',
    deliveryCity: 'Bogota',
    deliveryDepartment: 'Bogota D.C.',
    acceptance: {
      terms: {
        acceptance_token: 'test-token',
        permalink: 'https://example.com/terms',
      },
      personalData: {
        acceptance_token: 'personal-token',
        permalink: 'https://example.com/privacy',
      },
    },
    acceptedTerms: false,
    acceptedPrivacy: false,
    loading: false,
    error: '',
    formatPrice: (amount: number) => `$${amount / 100}`,
    onAcceptTerms: jest.fn(),
    onAcceptPrivacy: jest.fn(),
    onPay: jest.fn(),
    onBack: jest.fn(),
  };

  it('should disable payment without accepting terms', () => {
    render(<PaymentSummary {...props} />);

    const button = screen.getByRole('button', {
      name: 'Pay $90400',
    }) as HTMLButtonElement;

    expect(button.disabled).toBe(true);
  });

  it('should allow payment after accepting terms', () => {
    render(
      <PaymentSummary
        {...props}
        acceptedTerms={true}
        acceptedPrivacy={true}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Pay $90400',
      }),
    );

    expect(props.onPay).toHaveBeenCalled();
  });

  it('should handle acceptance and back actions', () => {
  render(<PaymentSummary {...props} />);

  const checkboxes = screen.getAllByRole('checkbox');

  fireEvent.click(checkboxes[0]);
  fireEvent.click(checkboxes[1]);

  expect(props.onAcceptTerms).toHaveBeenCalledWith(true);
  expect(props.onAcceptPrivacy).toHaveBeenCalledWith(true);

  fireEvent.click(
    screen.getByRole('button', {
      name: 'Back',
    }),
  );

  expect(props.onBack).toHaveBeenCalled();
});
});