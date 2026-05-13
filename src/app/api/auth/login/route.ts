import { NextResponse } from "next/server";
import { one } from "@/lib/db";
import { verifyPassword, createSession } from "@/lib/auth";

export async function POST(req: Request) {
  const { email, password } = await req.json();
  if (!email || !password) return NextResponse.json({ error: "Email and password required" }, { status: 400 });

  const user = await one<{ id: number; username: string; email: string; password: string }>(
    "SELECT id, username, email, password FROM users WHERE email = ? LIMIT 1", [email]
  );
  if (!user || !(await verifyPassword(password, user.password))) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }
  await createSession({ id: user.id, username: user.username, email: user.email });
  return NextResponse.json({ ok: true, user: { id: user.id, username: user.username, email: user.email } });
}
