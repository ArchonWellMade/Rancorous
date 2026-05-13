"use client";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminProductForm() {
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fd = Object.fromEntries(new FormData(e.currentTarget).entries());
    const r = await fetch("/api/admin/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fd) });
    setBusy(false);
    if (r.ok) { toast.success("Product added"); (e.target as HTMLFormElement).reset(); window.location.reload(); }
    else toast.error("Failed");
  }
  return (
    <form onSubmit={submit} className="bg-darkgray border border-gold/15 rounded-xl p-6 grid sm:grid-cols-2 gap-3">
      <input required name="name" placeholder="Product name" className="bg-black/50 border border-gold/25 rounded-md px-4 py-2 sm:col-span-2" />
      <input required name="category" placeholder="Category" className="bg-black/50 border border-gold/25 rounded-md px-4 py-2" />
      <input required name="price" type="number" step="0.01" placeholder="Price (NPR)" className="bg-black/50 border border-gold/25 rounded-md px-4 py-2" />
      <input name="original_price" type="number" step="0.01" placeholder="Original price" className="bg-black/50 border border-gold/25 rounded-md px-4 py-2" />
      <input name="stock" type="number" defaultValue={10} placeholder="Stock" className="bg-black/50 border border-gold/25 rounded-md px-4 py-2" />
      <input required name="image" placeholder="Image path (e.g. uploads/products/foo.jpg)" className="bg-black/50 border border-gold/25 rounded-md px-4 py-2 sm:col-span-2" />
      <input name="badge" placeholder="Badge (NEW, SALE…)" className="bg-black/50 border border-gold/25 rounded-md px-4 py-2" />
      <textarea name="description" rows={3} placeholder="Description" className="bg-black/50 border border-gold/25 rounded-md px-4 py-2 sm:col-span-2" />
      <button disabled={busy} className="btn-gold sm:col-span-2 !py-3 disabled:opacity-60">{busy ? "Saving..." : "Add Product"}</button>
    </form>
  );
}
