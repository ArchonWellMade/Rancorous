"use client";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart-store";
import { legacyAsset, formatPriceNPR } from "@/lib/utils";
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react";

export default function CartPage() {
  const items = useCart((s) => s.items);
  const update = useCart((s) => s.update);
  const remove = useCart((s) => s.remove);
  const subtotal = useCart((s) => s.subtotal());

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      <h1 className="section-title">Your Cart</h1>
      {items.length === 0 ? (
        <div className="text-center py-24">
          <ShoppingCart size={64} className="mx-auto opacity-30 mb-4" />
          <p className="opacity-70 mb-6">Your cart is empty.</p>
          <Link href="/shop" className="btn-gold">Browse Collections</Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[1fr_400px] gap-10 mt-10">
          <div className="space-y-4">
            {items.map((it) => (
              <div key={it.id} className="flex gap-4 bg-darkgray border border-gold/15 rounded-xl p-4">
                <Image src={legacyAsset(it.image)} alt={it.name} width={100} height={100} className="rounded-lg object-cover w-24 h-24" unoptimized />
                <div className="flex-1 min-w-0">
                  <Link href={`/shop/${it.id}`} className="font-serif text-lg text-gold hover:underline">{it.name}</Link>
                  <p className="text-xs opacity-70 uppercase tracking-wider mt-1">{it.category}</p>
                  <p className="mt-2 font-semibold">{formatPriceNPR(it.price)}</p>
                </div>
                <div className="flex flex-col items-end justify-between">
                  <button onClick={() => remove(it.id)} className="text-lightgray/60 hover:text-red-500" aria-label="Remove"><Trash2 size={18} /></button>
                  <div className="flex items-center bg-black/40 border border-gold/20 rounded-full text-sm">
                    <button onClick={() => update(it.id, it.quantity - 1)} className="px-3 py-1.5 hover:text-gold"><Minus size={12} /></button>
                    <span className="px-3 min-w-8 text-center">{it.quantity}</span>
                    <button onClick={() => update(it.id, it.quantity + 1)} className="px-3 py-1.5 hover:text-gold"><Plus size={12} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <aside className="bg-darkgray border border-gold/20 rounded-xl p-6 h-fit lg:sticky lg:top-32">
            <h2 className="font-serif text-2xl text-gold mb-6">Order Summary</h2>
            <div className="space-y-3 mb-6 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPriceNPR(subtotal)}</span></div>
              <div className="flex justify-between opacity-70"><span>Shipping</span><span>Calculated at checkout</span></div>
              <div className="flex justify-between pt-3 border-t border-gold/15 text-lg font-semibold text-gold"><span>Total</span><span>{formatPriceNPR(subtotal)}</span></div>
            </div>
            <Link href="/checkout" className="btn-gold w-full !py-4">Proceed to Checkout</Link>
            <Link href="/shop" className="block text-center text-sm text-gold-light mt-4 hover:underline">Continue shopping</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
