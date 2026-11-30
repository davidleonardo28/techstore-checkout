import type { Transaction } from '../types/transaction';

interface Props {
  result: Transaction;
  error: string;
  loading: boolean;
  formatPrice: (amount: number) => string;
  onCheckStatus: () => void;
  onClose: () => void;
}

export default function PaymentResult({
  result,
  error,
  loading,
  formatPrice,
  onCheckStatus,
  onClose,
}: Props) {
  const approved = result.status === 'APPROVED';
  const pending = result.status === 'PENDING';

  let title = 'Payment unsuccessful';
  let message = 'Your purchase could not be completed.';

  if (approved) {
    title = 'Payment approved';
    message = 'Your purchase was completed successfully.';
  } else if (pending) {
    title = 'Payment pending';
    message = 'Your payment is waiting for confirmation.';
  } else if (result.status === 'DECLINED') {
    title = 'Payment declined';
  }

  return (
    <div className="payment-result" aria-live="polite">
      <div className={`result-icon ${result.status.toLowerCase()}`}>
        {approved ? '✓' : pending ? '…' : '×'}
      </div>

      <h2>{title}</h2>

      <p>{message}</p>

      <h3>{formatPrice(result.totalAmount)}</h3>

      <div className="summary-details">
        <p>
          Status: <strong>{result.status}</strong>
        </p>

        <p>Reference: {result.reference}</p>

        {result.providerTransactionId && (
          <p>Payment ID: {result.providerTransactionId}</p>
        )}
      </div>

      {error && (
        <p className="form-error" role="alert">{error}</p>
      )}

      {pending && (
        <button
          type="button"
          className="primary-button"
          onClick={onCheckStatus}
          disabled={loading}
        >
          {loading
            ? 'Checking payment...'
            : 'Check payment status'}
        </button>
      )}

      <button
        type="button"
        className="secondary-button back-button"
        onClick={onClose}
        disabled={loading}
      >
        Back to products
      </button>
    </div>
  );
}