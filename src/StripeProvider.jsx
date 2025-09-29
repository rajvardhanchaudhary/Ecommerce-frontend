// src/StripeProvider.jsx
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";

// ⚠️ Hardcoded Publishable Key (safe for frontend, unlike SecretKey)
const stripePromise = loadStripe("pk_test_51S4h4oRttJZaVS5DNECgXoOZUHNkEeU1LQ2pbrUXU9KUq4KrUc1yudIyQhcNNTjSBcfymsjgGcwRZf2PLGJfti1A00e7acZT6G");

export default function StripeProvider({ children }) {
  return <Elements stripe={stripePromise}>{children}</Elements>;
}
