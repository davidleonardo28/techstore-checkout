import {
  describe,
  it,
  expect,
  jest,
  beforeEach,
} from '@jest/globals';

import {
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react';

import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import CheckoutModal from './CheckoutModal';
import checkoutReducer from '../store/checkoutSlice';

import {
  getAcceptance,
  tokenizeCard,
} from '../api/payment';

import {
  createCustomer,
  createTransaction,
  processPayment,
  getTransaction,
} from '../api/transactions';

jest.mock('../api/payment', () => ({
  getAcceptance: jest.fn(),
  tokenizeCard: jest.fn(),
}));

jest.mock('../api/transactions', () => ({
  createCustomer: jest.fn(),
  createTransaction: jest.fn(),
  processPayment: jest.fn(),
  getTransaction: jest.fn(),
}));

describe('CheckoutModal', () => {
  const product = {
    id: 3,
    name: 'Wireless Mouse',
    description: 'Ergonomic wireless mouse',
    priceInCents: 7990000,
    stock: 14,
    imageUrl: '/images/mouse.webp',
  };

  const transaction = {
    id: 'transaction-1',
    reference: 'reference-1',
    productId: 3,
    productAmount: 7990000,
    baseFee: 250000,
    deliveryFee: 800000,
    totalAmount: 9040000,
    currency: 'COP',
    status: 'PENDING' as const,
    providerTransactionId: null,
    paymentStarted: false,
    accessToken: 'test-token',
  };

  const approved = {
    ...transaction,
    status: 'APPROVED' as const,
    providerTransactionId: 'payment-1',
    paymentStarted: true,
  };

  beforeEach(() => {
    jest.resetAllMocks();

    HTMLDialogElement.prototype.showModal = jest.fn(
      function (this: HTMLDialogElement) {
        this.setAttribute('open', '');
      },
    );

    HTMLDialogElement.prototype.close = jest.fn(
      function (this: HTMLDialogElement) {
        this.removeAttribute('open');
      },
    );

    HTMLDialogElement.prototype.scrollTo = jest.fn();

    jest.mocked(getAcceptance).mockResolvedValue({
      terms: {
        acceptance_token: 'terms-token',
        permalink: 'https://example.com/terms',
      },
      personalData: {
        acceptance_token: 'privacy-token',
        permalink: 'https://example.com/privacy',
      },
    });

    jest.mocked(createCustomer)
      .mockResolvedValue('customer-1');

    jest.mocked(createTransaction)
      .mockResolvedValue(transaction);

    jest.mocked(tokenizeCard)
      .mockResolvedValue('card-token');

    jest.mocked(processPayment)
      .mockResolvedValue(approved);

    jest.mocked(getTransaction)
      .mockResolvedValue(approved);
  });

  function renderModal(recover = false) {
    const store = configureStore({
      reducer: {
        checkout: checkoutReducer,
      },
      preloadedState: {
        checkout: {
          selectedProduct: product,
          activePayment: recover ? transaction : null,
        },
      },
    });

    const onClose = jest.fn();

    render(
      <Provider store={store}>
        <CheckoutModal
          product={product}
          onClose={onClose}
        />
      </Provider>,
    );

    return { store, onClose };
  }

  function fillForm(expiration = '12/99') {
    const fields = [
      ['Full name', 'Test Customer'],
      ['Email', 'test@example.com'],
      ['Phone number', '3001234567'],
      ['Card holder', 'Test Customer'],
      ['Card number', '4242424242424242'],
      ['Expiration', expiration],
      ['CVC', '123'],
      ['Address', 'Calle 100'],
      ['City', 'Bogota'],
      ['Department', 'Bogota D.C.'],
    ];

    fields.forEach(([label, value]) => {
      fireEvent.change(
        screen.getByLabelText(
          new RegExp(`^${label}`),
        ),
        { target: { value } },
      );
    });
  }

  function submitForm() {
    const button = screen.getByRole('button', {
      name: 'Continue to summary',
    });

    fireEvent.submit(button.closest('form')!);
  }

  async function goToSummary() {
    fillForm();
    submitForm();

    await screen.findByText('Payment summary');
  }

  function pay() {
    screen.getAllByRole('checkbox').forEach((checkbox) => {
      fireEvent.click(checkbox);
    });

    fireEvent.click(
      screen.getByRole('button', {
        name: /^Pay /,
      }),
    );
  }

  it('should display checkout form', () => {
    renderModal();

    expect(
      screen.getByText('Complete your purchase'),
    ).toBeTruthy();

    expect(
      screen.getByText('Wireless Mouse'),
    ).toBeTruthy();
  });

  it('should reject an invalid card number', () => {
    renderModal();

    fireEvent.change(
      screen.getByLabelText(/Card number/),
      {
        target: { value: '1234567890123456' },
      },
    );

    submitForm();

    expect(
      screen.getByText('Invalid card number'),
    ).toBeTruthy();

    expect(getAcceptance).not.toHaveBeenCalled();
  });

  it('should reject an invalid expiration date', () => {
    renderModal();

    fillForm('13/29');
    submitForm();

    expect(
      screen.getByText('Invalid expiration date'),
    ).toBeTruthy();
  });

  it('should return to checkout form', async () => {
    renderModal();

    await goToSummary();

    fireEvent.click(
      screen.getByRole('button', { name: 'Back' }),
    );

    expect(
      screen.getByText('Complete your purchase'),
    ).toBeTruthy();
  });

  it('should complete an approved payment', async () => {
    const { store, onClose } = renderModal();

    await goToSummary();
    pay();

    expect(
      await screen.findByText('Payment approved'),
    ).toBeTruthy();

    expect(createCustomer).toHaveBeenCalled();
    expect(createTransaction).toHaveBeenCalled();
    expect(tokenizeCard).toHaveBeenCalled();
    expect(processPayment).toHaveBeenCalledTimes(1);

    expect(
      store.getState().checkout.activePayment?.status,
    ).toBe('APPROVED');

    await waitFor(() => {
      const button = screen.getByRole('button', {
        name: 'Back to products',
      }) as HTMLButtonElement;

      expect(button.disabled).toBe(false);
    });

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Back to products',
      }),
    );

    expect(onClose).toHaveBeenCalled();
  });

  it('should display a declined payment', async () => {
    jest.mocked(processPayment).mockResolvedValue({
      ...transaction,
      status: 'DECLINED',
      paymentStarted: true,
    });

    renderModal();

    await goToSummary();
    pay();

    expect(
      await screen.findByText('Payment declined'),
    ).toBeTruthy();
  });

  it('should handle acceptance service errors', async () => {
    jest.mocked(getAcceptance).mockRejectedValue(
      new Error('Connection failed'),
    );

    renderModal();

    fillForm();
    submitForm();

    expect(
      await screen.findByText(
        'Could not retrieve payment terms. Please try again.',
      ),
    ).toBeTruthy();
  });

  it('should handle card tokenization errors', async () => {
    jest.mocked(tokenizeCard).mockRejectedValue(
      new Error('Invalid token'),
    );

    renderModal();

    await goToSummary();
    pay();

    expect(
      await screen.findByText(
        'Could not prepare payment. Please check your information.',
      ),
    ).toBeTruthy();

    expect(processPayment).not.toHaveBeenCalled();
  });

  it('should verify payment after a connection error', async () => {
    jest.mocked(processPayment).mockRejectedValue(
      new Error('Connection failed'),
    );

    renderModal();

    await goToSummary();
    pay();

    expect(
      await screen.findByText('Payment approved'),
    ).toBeTruthy();

    expect(getTransaction).toHaveBeenCalledWith(
      transaction.id,
      transaction.accessToken,
    );
  });

  it('should recover a previous payment', async () => {
    renderModal(true);

    expect(
      await screen.findByText('Payment approved'),
    ).toBeTruthy();

    expect(getTransaction).toHaveBeenCalledWith(
      transaction.id,
      transaction.accessToken,
    );

    expect(processPayment).not.toHaveBeenCalled();
  });

  it('should check the status of a pending payment', async () => {
    jest.mocked(getTransaction)
      .mockResolvedValueOnce(transaction)
      .mockResolvedValueOnce(approved);

    renderModal(true);

    const button = screen.getByRole('button', {
      name: /Checking payment|Check payment status/,
    }) as HTMLButtonElement;

    await waitFor(() => {
      expect(button.disabled).toBe(false);
    });

    fireEvent.click(button);

    expect(
      await screen.findByText('Payment approved'),
    ).toBeTruthy();

    expect(processPayment).not.toHaveBeenCalled();
  });
});