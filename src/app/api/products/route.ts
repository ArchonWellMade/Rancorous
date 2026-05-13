import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(req: Request) {
  const idsParam = new URL(req.url).searchParams.get("ids");
  if (!idsParam) return NextResponse.json([]);
  const ids = idsParam.split(",").map(Number).filter(Boolean);
  if (!ids.length) return NextResponse.json([]);
  const placeholders = ids.map(() => "?").join(",");
  const rows = await query(`SELECT * FROM products WHERE id IN (${placeholders}) AND visible = true`, ids);
  return NextResponse.json(rows);
}
