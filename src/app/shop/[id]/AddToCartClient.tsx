"use client";
import { useState } from "react";
import { Heart, ShoppingCart, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { useCart, useWishlist } from "@/lib/cart-store";
import type { Product } from "@/lib/types";

export default function AddToCartClient({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const add = useCart((s) => s.add);
  const toggleWish = useWishlist((s) => s.toggle);
  const wished = useWishlist((s) => s.has(product.id));

  return (
    <div className="flex flex-wrap gap-3">
      <div className="flex items-center bg-darkgray border border-gold/25 rounded-full">
        <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-3 hover:text-gold" aria-label="Decrease"><Minus size={16} /></button>
        <span className="px-4 min-w-12 text-center">{qty}</span>
        <button onClick={() => setQty(Math.min(product.stock, qty + 1))} className="px-4 py-3 hover:text-gold" aria-label="Increase"><Plus size={16} /></button>
      </div>
      <button
        disabled={product.stock < 1}
        onClick={async () => { await add(product, qty); toast.success(`${product.name} ×${qty} added to cart`); }}
        className="btn-gold !py-3 disabled:opacity-50 disabled:cursor-not-allowed flex-1 min-w-48"
      ><ShoppingCart size={18} className="mr-2" /> Add to Cart</button>
      <button
        onClick={() => { toggleWish(product.id); toast.success(wished ? "Removed from wishlist" : "Added to wishlist"); }}
        className={`w-14 h-14 rounded-full border-2 flex items-center justify-center transition-all ${wished ? "border-red-500 text-red-500" : "border-gold/30 text-lightgray hover:border-gold hover:text-gold"}`}
        aria-label="Wishlist"
      ><Heart size={20} fill={wished ? "currentColor" : "none"} /></button>
    </div>
  );
}
