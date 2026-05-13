import { NextResponse } from "next/server";
import Stripe from "stripe";
import { exec } from "@/lib/db";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_dummy");

export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature") || "";
  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET || "");
  } catch (e) {
    return NextResponse.json({ error: `Webhook error: ${(e as Error).message}` }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const s = event.data.object as Stripe.Checkout.Session;
    const orderId = Number(s.metadata?.order_id);
    if (orderId) await exec("UPDATE orders SET status = 'processing' WHERE id = ?", [orderId]);
  }
  return NextResponse.json({ received: true });
}
