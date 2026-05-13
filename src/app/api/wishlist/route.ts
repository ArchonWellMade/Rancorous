import { NextResponse } from "next/server";
import { exec, query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const s = await getSession();
  if (!s) return NextResponse.json([]);
  const rows = await query<{ product_id: number }>("SELECT product_id FROM wishlist WHERE user_id = ?", [s.id]);
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ ok: true });
  const { product_id } = await req.json();
  await exec("INSERT INTO wishlist (user_id, product_id) VALUES (?, ?) ON CONFLICT (user_id, product_id) DO NOTHING", [s.id, Number(product_id)]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ ok: true });
  const { product_id } = await req.json();
  await exec("DELETE FROM wishlist WHERE user_id = ? AND product_id = ?", [s.id, Number(product_id)]);
  return NextResponse.json({ ok: true });
}
