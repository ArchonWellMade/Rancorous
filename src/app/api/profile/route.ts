import { NextResponse } from "next/server";
import { exec } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PATCH(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { fullname, username, email, phone, address } = await req.json();
  await exec(
    "UPDATE users SET fullname=?, username=?, email=?, phone=?, address=? WHERE id=?",
    [fullname || null, username, email, phone || null, address || null, s.id]
  );
  return NextResponse.json({ ok: true });
}
