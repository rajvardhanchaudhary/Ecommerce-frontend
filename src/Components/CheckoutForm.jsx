// src/components/CheckoutForm.js
import React from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

const CheckoutForm = ({ clientSecret }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [success, setSuccess] = React.useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    setError(null);

    const card = elements.getElement(CardElement);

    const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: { card },
    });

    if (stripeError) {
      setError(stripeError.message);
      setLoading(false);
      return;
    }

    if (paymentIntent && paymentIntent.status === "succeeded") {
      setSuccess(true);
    }

    setLoading(false);
  };

  return (
    <div className="checkout-form">
      {success ? (
        <p style={{ color: "green" }}>✅ Payment successful!</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: '#424770',
                  '::placeholder': {
                    color: '#aab7c4',
                  },
                },
                invalid: {
                  color: '#9e2146',
                },
              },
            }}
          />
          <button
            type="submit"
            disabled={!stripe || loading}
            style={{
              marginTop: 16,
              padding: '12px 24px',
              backgroundColor: '#7289da',
              color: 'white',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
            }}
          >
            {loading ? "Processing..." : "Pay Now"}
          </button>
          {error && <p style={{ color: "red", marginTop: 8 }}>❌ {error}</p>}
        </form>
      )}
    </div>
  );
};

export default CheckoutForm;