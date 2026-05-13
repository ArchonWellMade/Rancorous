import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPriceNPR(n: number) {
  return `रु ${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export function formatPriceAUD(npr: number) {
  const rate = 85; // approximation used in legacy code
  return `A$ ${(Number(npr) / rate).toFixed(2)}`;
}

const BASE = process.env.NEXT_PUBLIC_ASSET_BASE || "";

/** Resolve a legacy asset path to a URL Next.js can serve. */
export function legacyAsset(path: string | null | undefined): string {
  if (!path) return "/placeholder.png";
  if (/^https?:\/\//.test(path)) return path;
  // strip leading slashes
  const clean = path.replace(/^\/+/, "");
  // route through /legacy rewrite (defined in next.config.ts) so we hit xampp
  return `/legacy/${clean}`;
}
