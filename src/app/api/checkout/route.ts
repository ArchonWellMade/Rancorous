import { NextResponse } from "next/server";
import Stripe from "stripe";
import { query, exec } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { legacyAsset } from "@/lib/utils";
import type { Product } from "@/lib/types";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_dummy");

export async function POST(req: Request) {
  try {
    const { items, customer } = await req.json() as {
      items: { id: number; quantity: number }[];
      customer: Record<string, string>;
    };
    if (!items?.length) return NextResponse.json({ error: "Cart empty" }, { status: 400 });

    const session = await getSession();
    const ids = items.map((i) => i.id);
    const placeholders = ids.map(() => "?").join(",");
    const products = await query<Product>(`SELECT * FROM products WHERE id IN (${placeholders}) AND visible = true`, ids);
    if (products.length !== items.length) return NextResponse.json({ error: "Some products unavailable" }, { status: 400 });

    const origin = req.headers.get("origin") || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const lineItems = items.map((it) => {
      const p = products.find((x) => x.id === it.id)!;
      const imgRel = legacyAsset(p.image);
      const fullImg = imgRel.startsWith("http") ? imgRel : `${process.env.NEXT_PUBLIC_ASSET_BASE}/${p.image.replace(/^\/+/, "")}`;
      return {
        quantity: it.quantity,
        price_data: {
          currency: "aud",
          unit_amount: Math.round((Number(p.price) / 85) * 100), // NPR → AUD cents
          product_data: { name: p.name, description: p.description?.slice(0, 200) || undefined, images: [fullImg] },
        },
      };
    });

    const totalNPR = items.reduce((s, it) => s + Number(products.find((p) => p.id === it.id)!.price) * it.quantity, 0);

    // Create pending order first so webhook can match it
    const customerJson = JSON.stringify(customer);
    const orderRes = await exec(
      `INSERT INTO orders (user_id, total_amount, customer_info, status, item_count) VALUES (?, ?, ?, 'pending', ?)`,
      [session?.id ?? 0, totalNPR, customerJson, items.reduce((s, i) => s + i.quantity, 0)]
    );
    for (const it of items) {
      const p = products.find((x) => x.id === it.id)!;
      await exec("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)", [orderRes.insertId, p.id, it.quantity, p.price]);
    }

    const checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: lineItems,
      customer_email: customer.email,
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancel`,
      metadata: { order_id: String(orderRes.insertId), user_id: String(session?.id ?? 0) },
    });

    await exec("UPDATE orders SET stripe_session_id = ? WHERE id = ?", [checkout.id, orderRes.insertId]);
    return NextResponse.json({ url: checkout.url });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
