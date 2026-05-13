import { NextResponse } from "next/server";
import { exec, query } from "@/lib/db";
import { getSession } from "@/lib/auth";

// All endpoints are no-ops for guests; localStorage in zustand handles guest state.
export async function GET() {
  const s = await getSession();
  if (!s) return NextResponse.json([]);
  const rows = await query(
    `SELECT p.*, c.quantity, c.id AS cart_id FROM cart c JOIN products p ON p.id = c.product_id WHERE c.user_id = ?`,
    [s.id]
  );
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ ok: true });
  const { product_id, quantity } = await req.json();
  const qty = Math.max(1, Number(quantity) || 1);
  await exec(
    `INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)
     ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = cart.quantity + excluded.quantity`,
    [s.id, Number(product_id), qty]
  );
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ ok: true });
  const { product_id, quantity } = await req.json();
  await exec("UPDATE cart SET quantity = ? WHERE user_id = ? AND product_id = ?", [Math.max(1, Number(quantity)), s.id, Number(product_id)]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ ok: true });
  const pid = new URL(req.url).searchParams.get("product_id");
  if (pid) await exec("DELETE FROM cart WHERE user_id = ? AND product_id = ?", [s.id, Number(pid)]);
  else await exec("DELETE FROM cart WHERE user_id = ?", [s.id]);
  return NextResponse.json({ ok: true });
}
