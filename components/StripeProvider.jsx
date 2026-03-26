"use client";

import { useState, useEffect } from "react";
import { loadStripe } from "@stripe/stripe-js";

let stripePromise = null;

function getStripe() {
  if (!stripePromise) {
    const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    if (key) {
      stripePromise = loadStripe(key);
    }
  }
  return stripePromise;
}

/**
 * Hook to access Stripe instance.
 * Returns { stripe, isReady, error }
 */
export function useStripe() {
  const [stripe, setStripe] = useState(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    if (!key) {
      setError("Stripe não configurado");
      return;
    }
    getStripe()
      .then((s) => {
        setStripe(s);
        setIsReady(true);
      })
      .catch((e) => {
        setError(e.message);
      });
  }, []);

  return { stripe, isReady, error };
}

/**
 * Creates a PaymentIntent via our API and returns clientSecret.
 */
export async function createPaymentIntent({
  amount,
  paymentMethod,
  customerEmail,
  customerName,
  orderDetails,
}) {
  const res = await fetch("/api/create-payment-intent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: Math.round(amount * 100), // convert € to cents
      currency: "eur",
      paymentMethod,
      customerEmail,
      customerName,
      orderDetails,
    }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Erro ao criar pagamento");
  }

  return data;
}
