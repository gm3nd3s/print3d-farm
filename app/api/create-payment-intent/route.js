import { NextResponse } from "next/server";
import stripe from "@/lib/stripe";

/**
 * POST /api/create-payment-intent
 *
 * Creates a Stripe PaymentIntent for the given order.
 * Supports: card, mb_way, multibanco
 *
 * Body: { amount, currency, paymentMethod, customerEmail, customerName, metadata }
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      amount,        // in cents (e.g., 1250 = €12.50)
      currency = "eur",
      paymentMethod, // "card" | "mbway" | "multibanco"
      customerEmail,
      customerName,
      orderDetails,  // { file, tech, material, quality, finish, qty }
    } = body;

    if (!amount || amount < 50) {
      return NextResponse.json(
        { error: "Montante mínimo: €0.50" },
        { status: 400 }
      );
    }

    // Map our payment method names to Stripe payment_method_types
    const paymentMethodTypes = {
      card: ["card"],
      mbway: ["mb_way"],
      multibanco: ["multibanco"],
    };

    const types = paymentMethodTypes[paymentMethod] || ["card"];

    // Build metadata for order tracking
    const metadata = {
      customerName: customerName || "",
      customerEmail: customerEmail || "",
      fileName: orderDetails?.file || "",
      technology: orderDetails?.tech || "",
      material: orderDetails?.material || "",
      quality: orderDetails?.quality || "",
      finish: orderDetails?.finish || "",
      quantity: String(orderDetails?.qty || 1),
    };

    // Create Payment Intent
    const paymentIntentParams = {
      amount: Math.round(amount),
      currency,
      payment_method_types: types,
      metadata,
      receipt_email: customerEmail || undefined,
      description: `Print3D Farm — ${orderDetails?.file || "Encomenda"}`,
    };

    // MB WAY requires payment_method_options
    if (paymentMethod === "mbway") {
      // MB WAY doesn't need special options, but we can set setup_future_usage if needed
    }

    // Multibanco: Stripe creates a voucher with entity/reference automatically
    if (paymentMethod === "multibanco") {
      // Multibanco payments expire after a set time
    }

    const paymentIntent = await stripe.paymentIntents.create(paymentIntentParams);

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      status: paymentIntent.status,
    });
  } catch (err) {
    console.error("Stripe error:", err.message);
    return NextResponse.json(
      { error: err.message || "Erro ao processar pagamento" },
      { status: 500 }
    );
  }
}
