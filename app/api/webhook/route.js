import { NextResponse } from "next/server";
import stripe from "@/lib/stripe";

/**
 * POST /api/webhook
 *
 * Stripe webhook handler for payment confirmations.
 * Handles: payment_intent.succeeded, payment_intent.payment_failed
 *
 * Required: STRIPE_WEBHOOK_SECRET env var
 */
export async function POST(request) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET not configured");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // Handle events
  switch (event.type) {
    case "payment_intent.succeeded": {
      const pi = event.data.object;
      console.log(`Payment succeeded: ${pi.id} — €${(pi.amount / 100).toFixed(2)}`);
      console.log("Metadata:", pi.metadata);

      // TODO: Update order status in database
      // TODO: Send confirmation email to customer
      // TODO: Notify farm dashboard of new order

      break;
    }

    case "payment_intent.payment_failed": {
      const pi = event.data.object;
      console.error(`Payment failed: ${pi.id} — ${pi.last_payment_error?.message}`);

      // TODO: Notify customer of failed payment
      // TODO: Update order status

      break;
    }

    case "payment_intent.processing": {
      // MB WAY and Multibanco go through "processing" state
      const pi = event.data.object;
      console.log(`Payment processing: ${pi.id}`);
      break;
    }

    case "charge.succeeded": {
      const charge = event.data.object;
      // For Multibanco: charge.payment_method_details.multibanco has entity/reference
      if (charge.payment_method_details?.multibanco) {
        const mb = charge.payment_method_details.multibanco;
        console.log(`Multibanco paid — Entity: ${mb.entity}, Reference: ${mb.reference}`);
      }
      break;
    }

    default:
      // Unhandled event type
      break;
  }

  return NextResponse.json({ received: true });
}

// Disable body parsing — Stripe needs the raw body for signature verification
export const config = {
  api: {
    bodyParser: false,
  },
};
