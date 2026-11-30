import type { ChangeEvent, FormEvent } from 'react';

export interface CheckoutData {
  fullName: string;
  email: string;
  phoneNumber: string;
  cardHolder: string;
  cardNumber: string;
  expiration: string;
  cvc: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryDepartment: string;
}

interface Props {
  form: CheckoutData;
  cardBrand: string;
  error: string;
  loading: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function CheckoutForm({
  form,
  cardBrand,
  error,
  loading,
  onChange,
  onSubmit,
}: Props) {
  return (
    <form
      onSubmit={onSubmit}
      className="checkout-form"
      autoComplete="off"
    >
      <h3>Customer information</h3>

      <label>
        Full name
        <input
          name="fullName"
          placeholder="nombre completo"
          value={form.fullName}
          onChange={onChange}
          minLength={2}
          maxLength={120}
          required
        />
      </label>

      <div className="form-row">
        <label>
          Email
          <input
            type="email"
            name="email"
            placeholder="correo@ejemplo.com"
            value={form.email}
            onChange={onChange}
            maxLength={120}
            required
          />
        </label>

        <label>
          Phone number
          <input
            type="tel"
            name="phoneNumber"
            placeholder="3001234567"
            value={form.phoneNumber}
            onChange={onChange}
            pattern="[+]?[0-9]{7,15}"
            required
          />
        </label>
      </div>

      <h3>Credit card</h3>

      <p className="test-notice">
        Sandbox mode — use test cards only.
      </p>

      <div className="form-row">
        <label>
          Card holder
          <input
            name="cardHolder"
            value={form.cardHolder}
            onChange={onChange}
            autoComplete="off"
            required
          />
        </label>

        <label>
          <span className="card-label">
            Card number

            {cardBrand && (
              <span
                className={`card-badge ${
                  cardBrand === 'VISA' ? 'visa' : 'mastercard'
                }`}
              >
                {cardBrand}
              </span>
            )}
          </span>

          <input
            name="cardNumber"
            placeholder="0000 0000 0000 0000"
            inputMode="numeric"
            autoComplete="off"
            maxLength={19}
            value={form.cardNumber}
            onChange={onChange}
            required
          />
        </label>
      </div>

      <div className="form-row">
        <label>
          Expiration
          <input
            name="expiration"
            placeholder="MM/YY"
            pattern="[0-9]{2}/[0-9]{2}"
            maxLength={5}
            autoComplete="off"
            value={form.expiration}
            onChange={onChange}
            required
          />
        </label>

        <label>
          CVC
          <input
            type="password"
            name="cvc"
            placeholder="123"
            inputMode="numeric"
            pattern="[0-9]{3}"
            maxLength={3}
            autoComplete="off"
            value={form.cvc}
            onChange={onChange}
            required
          />
        </label>
      </div>

      <h3>Delivery information</h3>

      <label>
        Address
        <input
          name="deliveryAddress"
          placeholder="Calle 100 # 15-20"
          value={form.deliveryAddress}
          onChange={onChange}
          maxLength={150}
          required
        />
      </label>

      <div className="form-row">
        <label>
          City
          <input
            name="deliveryCity"
            placeholder="Bogota"
            value={form.deliveryCity}
            onChange={onChange}
            maxLength={80}
            required
          />
        </label>

        <label>
          Department
          <input
            name="deliveryDepartment"
            placeholder="Bogota D.C."
            value={form.deliveryDepartment}
            onChange={onChange}
            maxLength={80}
            required
          />
        </label>
      </div>

      {error && (
        <p className="form-error" role="alert">{error}</p>
      )}

      <button
        type="submit"
        className="primary-button"
        disabled={loading}
      >
        {loading ? 'Loading...' : 'Continue to summary'}
      </button>
    </form>
  );
}