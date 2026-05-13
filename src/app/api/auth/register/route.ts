import { NextResponse } from "next/server";
import { exec, one } from "@/lib/db";
import { hashPassword, createSession } from "@/lib/auth";

export async function POST(req: Request) {
  const { fullname, username, email, password, phone } = await req.json();
  if (!email || !password || !username) return NextResponse.json({ error: "Username, email, and password required" }, { status: 400 });
  if (password.length < 6) return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });

  const existing = await one("SELECT id FROM users WHERE email = ? OR username = ?", [email, username]);
  if (existing) return NextResponse.json({ error: "Email or username already taken" }, { status: 409 });

  const hash = await hashPassword(password);
  const res = await exec(
    "INSERT INTO users (username, email, password, fullname, phone) VALUES (?, ?, ?, ?, ?)",
    [username, email, hash, fullname || null, phone || null]
  );
  await createSession({ id: res.insertId, username, email });
  return NextResponse.json({ ok: true });
}
