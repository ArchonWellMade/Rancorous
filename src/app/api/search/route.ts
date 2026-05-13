import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(req: Request) {
  const term = new URL(req.url).searchParams.get("term") || "";
  if (term.trim().length < 2) return NextResponse.json([]);
  try {
    const rows = await query(
      "SELECT id, name, price, image FROM products WHERE visible=true AND (name ILIKE ? OR description ILIKE ? OR category ILIKE ?) ORDER BY id DESC LIMIT 15",
      [`%${term}%`, `%${term}%`, `%${term}%`]
    );
    return NextResponse.json(rows);
  } catch (e) {
    console.error("search:", (e as Error).message);
    return NextResponse.json([]);
  }
}
