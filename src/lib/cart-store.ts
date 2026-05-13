"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, Product } from "./types";

type CartState = {
  items: CartItem[];
  hydrated: boolean;
  add: (p: Product, qty?: number) => Promise<void>;
  remove: (id: number) => Promise<void>;
  update: (id: number, qty: number) => Promise<void>;
  clear: () => Promise<void>;
  syncFromServer: () => Promise<void>;
  count: () => number;
  subtotal: () => number;
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      hydrated: false,
      count: () => get().items.reduce((s, i) => s + i.quantity, 0),
      subtotal: () => get().items.reduce((s, i) => s + i.quantity * Number(i.price), 0),

      async add(p, qty = 1) {
        const items = [...get().items];
        const ex = items.find((i) => i.id === p.id);
        if (ex) ex.quantity += qty;
        else items.push({ ...p, quantity: qty });
        set({ items });
        await fetch("/api/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ product_id: p.id, quantity: qty }) });
      },
      async remove(id) {
        set({ items: get().items.filter((i) => i.id !== id) });
        await fetch(`/api/cart?product_id=${id}`, { method: "DELETE" });
      },
      async update(id, qty) {
        if (qty < 1) return get().remove(id);
        set({ items: get().items.map((i) => (i.id === id ? { ...i, quantity: qty } : i)) });
        await fetch("/api/cart", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ product_id: id, quantity: qty }) });
      },
      async clear() {
        set({ items: [] });
        await fetch("/api/cart", { method: "DELETE" });
      },
      async syncFromServer() {
        try {
          const r = await fetch("/api/cart");
          if (!r.ok) return;
          const data = (await r.json()) as CartItem[];
          if (Array.isArray(data) && data.length) set({ items: data, hydrated: true });
          else set({ hydrated: true });
        } catch {
          set({ hydrated: true });
        }
      },
    }),
    { name: "rancorous-cart" }
  )
);

type WishState = {
  ids: number[];
  toggle: (id: number) => Promise<void>;
  has: (id: number) => boolean;
  sync: () => Promise<void>;
};

export const useWishlist = create<WishState>()(
  persist(
    (set, get) => ({
      ids: [],
      has: (id) => get().ids.includes(id),
      async toggle(id) {
        const has = get().ids.includes(id);
        set({ ids: has ? get().ids.filter((x) => x !== id) : [...get().ids, id] });
        await fetch("/api/wishlist", { method: has ? "DELETE" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ product_id: id }) });
      },
      async sync() {
        try {
          const r = await fetch("/api/wishlist");
          if (r.ok) {
            const data = (await r.json()) as { product_id: number }[];
            set({ ids: data.map((d) => d.product_id) });
          }
        } catch {}
      },
    }),
    { name: "rancorous-wishlist" }
  )
);
