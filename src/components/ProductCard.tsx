"use client";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { useCart, useWishlist } from "@/lib/cart-store";
import { legacyAsset, formatPriceNPR } from "@/lib/utils";
import type { Product } from "@/lib/types";

export default function ProductCard({ p }: { p: Product }) {
  const add = useCart((s) => s.add);
  const toggleWish = useWishlist((s) => s.toggle);
  const wished = useWishlist((s) => s.has(p.id));

  return (
    <div className="group relative bg-darkgray border border-gold/15 rounded-2xl overflow-hidden hover:border-gold transition-all hover:-translate-y-2 hover:shadow-[0_15px_40px_rgba(212,175,55,.15)]">
      <Link href={`/shop/${p.id}`} className="block relative aspect-square overflow-hidden bg-black">
        <Image src={legacyAsset(p.image)} alt={p.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover group-hover:scale-110 transition-transform duration-700" unoptimized />
        {p.badge && <span className="absolute top-3 left-3 bg-gold text-black text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">{p.badge}</span>}
        {p.original_price && p.original_price > p.price && (
          <span className="absolute top-3 right-3 bg-red-600 text-white text-xs px-2 py-1 rounded">-{Math.round((1 - p.price / p.original_price) * 100)}%</span>
        )}
      </Link>
      <button
        onClick={() => { toggleWish(p.id); toast.success(wished ? "Removed from wishlist" : "Added to wishlist"); }}
        className={`absolute top-3 right-3 w-9 h-9 rounded-full backdrop-blur bg-black/40 flex items-center justify-center transition-all ${wished ? "text-red-500" : "text-white hover:text-gold"}`}
        aria-label="Wishlist"
      >
        <Heart size={16} fill={wished ? "currentColor" : "none"} />
      </button>
      <div className="p-4">
        <p className="text-xs uppercase tracking-wider text-gold-light/70 mb-1">{p.category}</p>
        <Link href={`/shop/${p.id}`}><h3 className="font-serif text-lg text-gold mb-2 line-clamp-1">{p.name}</h3></Link>
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-semibold text-lightgray">{formatPriceNPR(p.price)}</p>
            {p.original_price && p.original_price > p.price && (
              <p className="text-xs line-through opacity-60">{formatPriceNPR(p.original_price)}</p>
            )}
          </div>
          <button
            onClick={() => { add(p); toast.success(`${p.name} added to cart`); }}
            disabled={p.stock < 1}
            className="bg-gold text-black p-2.5 rounded-full hover:bg-gold-light hover:scale-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Add to cart"
          ><ShoppingCart size={16} /></button>
        </div>
      </div>
    </div>
  );
}
