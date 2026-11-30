import {
  describe,
  it,
  expect,
  jest,
  beforeEach,
} from '@jest/globals';

import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import ProductsPage from './ProductsPage';
import checkoutReducer from '../store/checkoutSlice';
import { api } from '../api/client';

jest.mock('../api/client', () => ({
  api: {
    get: jest.fn(),
  },
}));

jest.mock('../components/CheckoutModal', () => ({
  __esModule: true,
  default: () => null,
}));

describe('ProductsPage', () => {
  const product = {
    id: 3,
    name: 'Wireless Mouse',
    description: 'Ergonomic wireless mouse',
    priceInCents: 7990000,
    stock: 14,
    imageUrl: '/images/mouse.webp',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  function renderPage() {
    const store = configureStore({
      reducer: {
        checkout: checkoutReducer,
      },
    });

    render(
      <Provider store={store}>
        <ProductsPage />
      </Provider>,
    );
  }

  it('should display available products', async () => {
    jest.mocked(api.get).mockResolvedValue({
      data: [product],
    });

    renderPage();

    expect(
      await screen.findByText('Wireless Mouse'),
    ).toBeTruthy();

    expect(
      screen.getByText('14 units available'),
    ).toBeTruthy();
  });

  it('should display error when products cannot load', async () => {
    jest.mocked(api.get).mockRejectedValue(
      new Error('Connection failed'),
    );

    renderPage();

    expect(
      await screen.findByText('Could not load products'),
    ).toBeTruthy();
  });
});