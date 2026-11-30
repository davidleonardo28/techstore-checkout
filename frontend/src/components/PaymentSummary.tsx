import type { Acceptance } from '../api/payment';

interface Props {
  productAmount: number;
  baseFee: number;
  deliveryFee: number;
  total: number;
  cardBrand: string;
  lastFour: string;
  fullName: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryDepartment: string;
  acceptance: Acceptance | null;
  acceptedTerms: boolean;
  acceptedPrivacy: boolean;
  loading: boolean;
  error: string;
  formatPrice: (amount: number) => string;
  onAcceptTerms: (value: boolean) => void;
  onAcceptPrivacy: (value: boolean) => void;
  onPay: () => void;
  onBack: () => void;
}

export default function PaymentSummary({
  productAmount,
  baseFee,
  deliveryFee,
  total,
  cardBrand,
  lastFour,
  fullName,
  deliveryAddress,
  deliveryCity,
  deliveryDepartment,
  acceptance,
  acceptedTerms,
  acceptedPrivacy,
  loading,
  error,
  formatPrice,
  onAcceptTerms,
  onAcceptPrivacy,
  onPay,
  onBack,
}: Props) {
  return (
    <div className="payment-summary">
      <div className="summary-row">
        <span>Product</span>
        <strong>{formatPrice(productAmount)}</strong>
      </div>

      <div className="summary-row">
        <span>Base fee</span>
        <span>{formatPrice(baseFee)}</span>
      </div>

      <div className="summary-row">
        <span>Delivery fee</span>
        <span>{formatPrice(deliveryFee)}</span>
      </div>

      <hr />

      <div className="summary-row summary-total">
        <strong>Total</strong>
        <strong>{formatPrice(total)}</strong>
      </div>

      <div className="summary-details">
        <h3>Payment method</h3>

        <div className="card-chip">
          <span
            className={`card-badge ${
              cardBrand === 'VISA' ? 'visa' : 'mastercard'
            }`}
          >
            {cardBrand}
          </span>

          <span>•••• {lastFour}</span>
        </div>

        <h3>Delivery information</h3>

        <p>{fullName}</p>
        <p>{deliveryAddress}</p>
        <p>{deliveryCity}, {deliveryDepartment}</p>
      </div>

      {acceptance && (
        <div className="acceptance-options">
          <label>
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) =>
                onAcceptTerms(event.target.checked)
              }
              disabled={loading}
            />

            <span>
              I accept the{' '}
              <a
                href={acceptance.terms.permalink}
                target="_blank"
                rel="noreferrer"
              >
                terms and conditions.
              </a>
            </span>
          </label>

          <label>
            <input
              type="checkbox"
              checked={acceptedPrivacy}
              onChange={(event) =>
                onAcceptPrivacy(event.target.checked)
              }
              disabled={loading}
            />

            <span>
              I authorize the{' '}
              <a
                href={acceptance.personalData.permalink}
                target="_blank"
                rel="noreferrer"
              >
                processing of personal data.
              </a>
            </span>
          </label>
        </div>
      )}

      {error && (
        <p className="form-error" role="alert">{error}</p>
      )}

      <button
        type="button"
        className="primary-button"
        disabled={
          loading || !acceptance ||
          !acceptedTerms || !acceptedPrivacy
        }
        onClick={onPay}
      >
        {loading
          ? 'Processing payment...'
          : `Pay ${formatPrice(total)}`}
      </button>

      <button
        type="button"
        className="secondary-button back-button"
        disabled={loading}
        onClick={onBack}
      >
        Back
      </button>
    </div>
  );
}