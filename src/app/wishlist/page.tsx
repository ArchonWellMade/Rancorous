"use client";
import { useEffect, useState } from "react";
import { useWishlist } from "@/lib/cart-store";
import type { Product } from "@/lib/types";
import ProductCard from "@/components/ProductCard";
import Link from "next/link";

export default function WishlistPage() {
  const ids = useWishlist((s) => s.ids);
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!ids.length) { setItems([]); setLoading(false); return; }
      setLoading(true);
      const r = await fetch(`/api/products?ids=${ids.join(",")}`);
      if (r.ok && !cancelled) setItems(await r.json());
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [ids]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <h1 className="section-title">Your Wishlist</h1>
      {loading ? <p className="text-center opacity-60 py-12">Loading...</p>
        : items.length === 0 ? (
          <div className="text-center py-24">
            <p className="opacity-70 mb-6">You haven&apos;t saved anything yet.</p>
            <Link href="/shop" className="btn-gold">Explore Collections</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-8">
            {items.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        )}
    </div>
  );
}
