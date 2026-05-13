import { NextResponse } from "next/server";
import { exec } from "@/lib/db";

export async function POST(req: Request) {
  const { name, email, phone, subject, message, consent } = await req.json();
  if (!name || !email || !subject || !message) return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  await exec(
    "INSERT INTO contacts (name, email, phone, subject, message, consent) VALUES (?, ?, ?, ?, ?, ?)",
    [name, email, phone || null, subject, message, consent ? 1 : 0]
  );
  return NextResponse.json({ ok: true });
}
