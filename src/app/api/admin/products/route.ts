import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { exec } from "@/lib/db";

async function gate() {
  const c = await cookies();
  return c.get("rancorous_admin")?.value === "1";
}

export async function POST(req: Request) {
  if (!(await gate())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json();
  await exec(
    "INSERT INTO products (name, description, category, price, original_price, image, badge, stock, visible) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)",
    [b.name, b.description || null, b.category, Number(b.price), b.original_price ? Number(b.original_price) : null, b.image, b.badge || null, Number(b.stock || 0)]
  );
  return NextResponse.json({ ok: true });
}
