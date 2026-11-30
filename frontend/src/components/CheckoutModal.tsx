import { useEffect, useRef, useState } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import type { Product } from '../types/product';
import type {
  Transaction,
  CreatedTransaction,
} from '../types/transaction';

import type { RootState, AppDispatch } from '../store/store';
import { savePayment } from '../store/checkoutSlice';

import type { Acceptance } from '../api/payment';
import { getAcceptance, tokenizeCard } from '../api/payment';

import {
  createCustomer,
  createTransaction,
  processPayment,
  getTransaction,
} from '../api/transactions';

import CheckoutForm from './CheckoutForm';
import type { CheckoutData } from './CheckoutForm';
import PaymentSummary from './PaymentSummary';
import PaymentResult from './PaymentResult';

interface Props {
  product: Product;
  onClose: () => void;
}

export default function CheckoutModal({ product, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dispatch = useDispatch<AppDispatch>();

  const savedPayment = useSelector(
    (state: RootState) => state.checkout.activePayment,
  );

  const [recovered] = useState(savedPayment);

  const [form, setForm] = useState<CheckoutData>({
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
  });

  const [step, setStep] = useState<
    'form' | 'summary' | 'result'
  >(recovered ? 'result' : 'form');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(!!recovered);

  const [acceptance, setAcceptance] =
    useState<Acceptance | null>(null);

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);

  const [created, setCreated] =
    useState<CreatedTransaction | null>(recovered);

  const [result, setResult] =
    useState<Transaction | null>(
      recovered ? { ...recovered, status: 'PENDING' } : null,
    );

  const productAmount =
    created?.productAmount ?? product.priceInCents;

  const baseFee = created?.baseFee ?? 250000;
  const deliveryFee = created?.deliveryFee ?? 800000;

  const total =
    created?.totalAmount ??
    productAmount + baseFee + deliveryFee;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();

    return () => dialog?.close();
  }, []);

  useEffect(() => {
    dialogRef.current?.scrollTo(0, 0);
  }, [step]);

  // Recover payment after refreshing the page.
  useEffect(() => {
    if (!recovered) return;

    let cancelled = false;

    getTransaction(recovered.id, recovered.accessToken)
      .then((transaction) => {
        if (cancelled) return;

        setResult(transaction);

        dispatch(savePayment({
          ...transaction,
          accessToken: recovered.accessToken,
        }));
      })
      .catch(() => {
        if (!cancelled) {
          setError('Could not recover payment status.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [recovered, dispatch]);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    if (loading) return;

    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(amount / 100);

  const cardNumber = form.cardNumber.replace(/\s/g, '');

  const getCardBrand = (number: string) => {
    if (number.startsWith('4')) {
      return 'VISA';
    }

    const prefix = Number(number.slice(0, 4));

    if (
      /^5[1-5]/.test(number) ||
      (prefix >= 2221 && prefix <= 2720)
    ) {
      return 'Mastercard';
    }

    return '';
  };

  const cardBrand = getCardBrand(cardNumber);

  const isValidCard = (number: string) => {
    if (!/^\d{16}$/.test(number)) {
      return false;
    }

    const digits = number.split('').map(Number);

    const sum = digits.reverse().reduce((total, digit, index) => {
      const value = index % 2 === 1 ? digit * 2 : digit;
      return total + (value > 9 ? value - 9 : value);
    }, 0);

    return sum % 10 === 0;
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (loading) return;

    setError('');

    if (!cardBrand || !isValidCard(cardNumber)) {
      setError('Invalid card number');
      return;
    }

    const [month, year] = form.expiration.split('/').map(Number);

    if (
      !/^\d{2}\/\d{2}$/.test(form.expiration) ||
      !month ||
      month > 12 ||
      new Date(2000 + year, month, 1) <= new Date()
    ) {
      setError('Invalid expiration date');
      return;
    }

    setLoading(true);

    try {
      const data = await getAcceptance();

      setAcceptance(data);
      setAcceptedTerms(false);
      setAcceptedPrivacy(false);
      setStep('summary');
    } catch {
      setError('Could not retrieve payment terms. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateResult = (
    transaction: Transaction,
    accessToken: string,
  ) => {
    setResult(transaction);

    dispatch(savePayment({
      ...transaction,
      accessToken,
    }));
  };

  const handlePayment = async () => {
    if (
      loading ||
      !acceptance ||
      !acceptedTerms ||
      !acceptedPrivacy
    ) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      let transaction = created;

      if (!transaction) {
        const customerId = await createCustomer({
          fullName: form.fullName,
          email: form.email,
          phoneNumber: form.phoneNumber,
        });

        transaction = await createTransaction({
          productId: product.id,
          customerId,
          deliveryAddress: form.deliveryAddress,
          deliveryCity: form.deliveryCity,
          deliveryDepartment: form.deliveryDepartment,
        });

        setCreated(transaction);

        if (
          transaction.productAmount !== productAmount ||
          transaction.baseFee !== baseFee ||
          transaction.deliveryFee !== deliveryFee ||
          transaction.totalAmount !== total
        ) {
          setError('The price has changed. Please review the new total.');
          return;
        }
      }

      const [month, year] = form.expiration.split('/');

      const cardToken = await tokenizeCard({
        number: cardNumber,
        cvc: form.cvc,
        exp_month: month,
        exp_year: year,
        card_holder: form.cardHolder,
      });

      if (!cardToken) {
        throw new Error('Invalid card token');
      }

      setForm((previous) => ({
        ...previous,
        cardNumber: '',
        cardHolder: '',
        expiration: '',
        cvc: '',
      }));

      // Save transaction before sending payment.
      updateResult(transaction, transaction.accessToken);
      setStep('result');

      try {
        const payment = await processPayment(
          transaction.id,
          transaction.accessToken,
          {
            cardToken,
            installments: 1,
            acceptanceToken: acceptance.terms.acceptance_token,
            personalAuthToken: acceptance.personalData.acceptance_token,
          },
        );

        updateResult(payment, transaction.accessToken);

        if (payment.status === 'PENDING') {
          await new Promise((resolve) =>
            setTimeout(resolve, 2000),
          );

          const updated = await getTransaction(
            transaction.id,
            transaction.accessToken,
          );

          updateResult(updated, transaction.accessToken);
        }
      } catch {
        try {
          const updated = await getTransaction(
            transaction.id,
            transaction.accessToken,
          );

          updateResult(updated, transaction.accessToken);

          if (updated.status === 'PENDING') {
            setError('Payment has not been confirmed. Check its status.');
          }
        } catch {
          setError(
            'Could not confirm payment. Do not submit another payment.',
          );
        }
      }
    } catch {
      setError('Could not prepare payment. Please check your information.');
    } finally {
      setLoading(false);
    }
  };

  const checkPaymentStatus = async () => {
    if (!created || loading) return;

    setLoading(true);
    setError('');

    try {
      const updated = await getTransaction(
        created.id,
        created.accessToken,
      );

      updateResult(updated, created.accessToken);
    } catch {
      setError('Could not retrieve payment status.');
    } finally {
      setLoading(false);
    }
  };

  const closeCheckout = () => {
    if (loading) return;

    if (step === 'result' && result?.status === 'PENDING') {
      setError('Please confirm the payment status before closing.');
      return;
    }

    onClose();
  };

  const goBack = () => {
    setCreated(null);
    setError('');
    setStep('form');
  };

  return (
    <dialog
      ref={dialogRef}
      className="checkout-modal"
      aria-labelledby="checkout-title"
      onCancel={(event) => {
        event.preventDefault();
        closeCheckout();
      }}
    >
      <div className="modal-header">
        <h2 id="checkout-title">
          {step === 'form'
            ? 'Complete your purchase'
            : step === 'summary'
              ? 'Payment summary'
              : 'Payment result'}
        </h2>

        <button
          type="button"
          className="close-button"
          aria-label="Close checkout"
          onClick={closeCheckout}
          disabled={loading}
        >
          ×
        </button>
      </div>

      <div className="checkout-product">
        <img src={product.imageUrl} alt={product.name} />

        <div>
          <strong>{product.name}</strong>
          <p>{formatPrice(productAmount)}</p>
        </div>
      </div>

      {step === 'form' && (
        <CheckoutForm
          form={form}
          cardBrand={cardBrand}
          error={error}
          loading={loading}
          onChange={handleChange}
          onSubmit={handleSubmit}
        />
      )}

      {step === 'summary' && (
        <PaymentSummary
          productAmount={productAmount}
          baseFee={baseFee}
          deliveryFee={deliveryFee}
          total={total}
          cardBrand={cardBrand}
          lastFour={cardNumber.slice(-4)}
          fullName={form.fullName}
          deliveryAddress={form.deliveryAddress}
          deliveryCity={form.deliveryCity}
          deliveryDepartment={form.deliveryDepartment}
          acceptance={acceptance}
          acceptedTerms={acceptedTerms}
          acceptedPrivacy={acceptedPrivacy}
          loading={loading}
          error={error}
          formatPrice={formatPrice}
          onAcceptTerms={setAcceptedTerms}
          onAcceptPrivacy={setAcceptedPrivacy}
          onPay={handlePayment}
          onBack={goBack}
        />
      )}

      {step === 'result' && result && (
        <PaymentResult
          result={result}
          error={error}
          loading={loading}
          formatPrice={formatPrice}
          onCheckStatus={checkPaymentStatus}
          onClose={closeCheckout}
        />
      )}
    </dialog>
  );
}