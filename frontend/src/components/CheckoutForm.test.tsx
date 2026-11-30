import { describe, it, expect, jest } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react';
import CheckoutForm from './CheckoutForm';

describe('CheckoutForm', () => {
  const props = {
    form: {
      fullName: '',
      email: '',
      phoneNumber: '',
      cardHolder: '',
      cardNumber: '',
      expiration: '',
      cvc: '',
      deliveryAddress: '',
      deliveryCity: '',
      deliveryDepartment: '',
    },
    cardBrand: '',
    error: '',
    loading: false,
    onChange: jest.fn(),
    onSubmit: jest.fn(),
  };

  it('should handle customer information changes', () => {
    render(<CheckoutForm {...props} />);

    fireEvent.change(
      screen.getByLabelText('Full name'),
      {
        target: { value: 'David Barrera' },
      },
    );

    expect(props.onChange).toHaveBeenCalled();
  });

  it('should display card brand and validation error', () => {
    render(
      <CheckoutForm
        {...props}
        cardBrand="VISA"
        error="Invalid card number"
      />,
    );

    expect(screen.getByText('VISA')).toBeTruthy();
    expect(screen.getByRole('alert').textContent)
      .toBe('Invalid card number');
  });
});