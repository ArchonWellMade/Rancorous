"use client";
import { useState } from "react";
import { useCart } from "@/lib/cart-store";
import { formatPriceNPR } from "@/lib/utils";
import { toast } from "sonner";

export default function CheckoutPage() {
  const items = useCart((s) => s.items);
  const subtotal = useCart((s) => s.subtotal());
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!items.length) { toast.error("Cart is empty"); return; }
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    const customer = Object.fromEntries(fd.entries());
    try {
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: items.map((i) => ({ id: i.id, quantity: i.quantity })), customer }),
      });
      const data = await r.json();
      if (!r.ok || !data.url) throw new Error(data.error || "Failed to start checkout");
      window.location.href = data.url;
    } catch (err) {
      toast.error((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      <h1 className="section-title">Checkout</h1>
      <form onSubmit={submit} className="grid lg:grid-cols-[1fr_420px] gap-10 mt-10">
        <div className="bg-darkgray border border-gold/15 rounded-xl p-6">
          <h2 className="font-serif text-2xl text-gold mb-6">Shipping & Contact</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              ["fullname", "Full Name", "text"],
              ["email", "Email Address", "email"],
              ["phone", "Phone", "tel"],
              ["country", "Country", "text"],
              ["address", "Street Address", "text", true],
              ["city", "City", "text"],
              ["state", "State / Region", "text"],
              ["zip", "ZIP / Postal Code", "text"],
            ].map(([name, label, type, full]) => (
              <label key={name as string} className={`block ${full ? "sm:col-span-2" : ""}`}>
                <span className="text-xs uppercase tracking-wider opacity-80">{label}</span>
                <input required name={name as string} type={type as string} className="mt-1 w-full bg-black/50 border border-gold/25 rounded-md px-4 py-3 focus:outline-none focus:border-gold" />
              </label>
            ))}
          </div>
          <label className="block mt-4">
            <span className="text-xs uppercase tracking-wider opacity-80">Order notes (optional)</span>
            <textarea name="notes" rows={3} className="mt-1 w-full bg-black/50 border border-gold/25 rounded-md px-4 py-3 focus:outline-none focus:border-gold" />
          </label>
        </div>

        <aside className="bg-darkgray border border-gold/20 rounded-xl p-6 h-fit lg:sticky lg:top-32">
          <h2 className="font-serif text-2xl text-gold mb-6">Order</h2>
          <div className="space-y-3 mb-6 max-h-72 overflow-y-auto pr-2">
            {items.map((i) => (
              <div key={i.id} className="flex justify-between text-sm">
                <span className="opacity-90">{i.name} <span className="opacity-60">×{i.quantity}</span></span>
                <span>{formatPriceNPR(i.price * i.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="pt-4 border-t border-gold/15 flex justify-between text-lg font-semibold text-gold mb-6">
            <span>Total</span><span>{formatPriceNPR(subtotal)}</span>
          </div>
          <button disabled={busy || !items.length} className="btn-gold w-full !py-4 disabled:opacity-60">
            {busy ? "Redirecting to Stripe..." : "Pay Securely"}
          </button>
          <p className="text-xs opacity-60 mt-3 text-center">You&apos;ll be redirected to Stripe to complete payment.</p>
        </aside>
      </form>
    </div>
  );
}
