import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { one } from "./db";
import type { SessionUser, User } from "./types";

const COOKIE = "rancorous_session";
const secret = new TextEncoder().encode(process.env.JWT_SECRET || "dev-secret");

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 10);
}
export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}

export async function createSession(user: SessionUser) {
  const token = await new SignJWT({ sub: String(user.id), email: user.email, username: user.username })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);

  const c = await cookies();
  c.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function destroySession() {
  const c = await cookies();
  c.delete(COOKIE);
}

export async function getSession(): Promise<SessionUser | null> {
  const c = await cookies();
  const tok = c.get(COOKIE)?.value;
  if (!tok) return null;
  try {
    const { payload } = await jwtVerify(tok, secret);
    return { id: Number(payload.sub), email: String(payload.email), username: String(payload.username) };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<User | null> {
  const s = await getSession();
  if (!s) return null;
  try {
    return await one<User>(
      "SELECT id, username, email, fullname, phone, address, profile_pic, avatar FROM users WHERE id = ?",
      [s.id]
    );
  } catch (e) {
    console.error("getCurrentUser DB error:", (e as Error).message);
    return null;
  }
}

export async function requireUser(): Promise<SessionUser> {
  const s = await getSession();
  if (!s) throw new Error("UNAUTHORIZED");
  return s;
}
