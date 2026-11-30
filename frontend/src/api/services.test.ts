import { describe, it, expect, jest, beforeEach } from "@jest/globals";

import axios from "axios";
import { api } from "./client";

import { getAcceptance, tokenizeCard } from "./payment";

import {
  createCustomer,
  createTransaction,
  processPayment,
  getTransaction,
} from "./transactions";

jest.mock("axios", () => ({
  __esModule: true,
  default: {
    create: jest.fn(() => ({
      get: jest.fn(),
      post: jest.fn(),
    })),
    post: jest.fn(),
  },
}));

describe("API services", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should create the API client", () => {
    expect(api).toBeDefined();
  });

  it("should retrieve acceptance tokens", async () => {
    const acceptance = {
      terms: {
        acceptance_token: "terms-token",
        permalink: "https://example.com/terms",
      },
      personalData: {
        acceptance_token: "privacy-token",
        permalink: "https://example.com/privacy",
      },
    };

    jest.mocked(api.get).mockResolvedValue({
      data: acceptance,
    });

    expect(await getAcceptance()).toEqual(acceptance);

    expect(api.get).toHaveBeenCalledWith("/payments/acceptance");
  });

  it("should tokenize a credit card", async () => {
    jest.mocked(axios.post).mockResolvedValue({
      data: {
        data: {
          id: "card-token",
        },
      },
    });

    const card = {
      number: "4242424242424242",
      cvc: "123",
      exp_month: "12",
      exp_year: "29",
      card_holder: "Test Customer",
    };

    expect(await tokenizeCard(card)).toBe("card-token");

    expect(axios.post).toHaveBeenCalledWith(
      expect.stringContaining("/tokens/cards"),
      card,
      expect.any(Object),
    );
  });

  it("should create a customer", async () => {
    const customer = {
      fullName: "Test Customer",
      email: "test@example.com",
      phoneNumber: "3001234567",
    };

    jest.mocked(api.post).mockResolvedValue({
      data: {
        customerId: "customer-1",
      },
    });

    expect(await createCustomer(customer)).toBe("customer-1");

    expect(api.post).toHaveBeenCalledWith("/customers", customer);
  });

  it("should create a transaction", async () => {
    const checkout = {
      productId: 3,
      customerId: "customer-1",
      deliveryAddress: "Calle 100",
      deliveryCity: "Bogota",
      deliveryDepartment: "Bogota D.C.",
    };

    const response = {
      id: "transaction-1",
      status: "PENDING",
      accessToken: "test-token",
    };

    jest.mocked(api.post).mockResolvedValue({
      data: response,
    });

    expect(await createTransaction(checkout)).toEqual(response);

    expect(api.post).toHaveBeenCalledWith("/transactions", checkout);
  });

  it("should process a payment", async () => {
    const payment = {
      cardToken: "card-token",
      installments: 1,
      acceptanceToken: "terms-token",
      personalAuthToken: "privacy-token",
    };

    const response = {
      id: "transaction-1",
      status: "APPROVED",
    };

    jest.mocked(api.post).mockResolvedValue({
      data: response,
    });

    expect(
      await processPayment("transaction-1", "test-token", payment),
    ).toEqual(response);

    expect(api.post).toHaveBeenCalledWith(
      "/transactions/transaction-1/pay",
      payment,
      {
        headers: {
          "x-checkout-token": "test-token",
        },
      },
    );
  });

  it("should retrieve a transaction", async () => {
    const response = {
      id: "transaction-1",
      status: "APPROVED",
    };

    jest.mocked(api.get).mockResolvedValue({
      data: response,
    });

    expect(await getTransaction("transaction-1", "test-token")).toEqual(
      response,
    );

    expect(api.get).toHaveBeenCalledWith("/transactions/transaction-1", {
      headers: {
        "x-checkout-token": "test-token",
      },
    });
  });
});
