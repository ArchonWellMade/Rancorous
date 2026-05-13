import { query } from "@/lib/db";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/types";
import Link from "next/link";

export const revalidate = 60;

type SP = { category?: string; search?: string; min_price?: string; max_price?: string; sort?: string; page?: string };

export default async function ShopPage(props: { searchParams: Promise<SP> }) {
  const sp = await props.searchParams;
  const where: string[] = ["visible = true"];
  const params: unknown[] = [];
  if (sp.category) { where.push("category = ?"); params.push(sp.category); }
  if (sp.search) { where.push("(name LIKE ? OR description LIKE ?)"); params.push(`%${sp.search}%`, `%${sp.search}%`); }
  if (sp.min_price) { where.push("price >= ?"); params.push(Number(sp.min_price)); }
  if (sp.max_price) { where.push("price <= ?"); params.push(Number(sp.max_price)); }

  const sortMap: Record<string, string> = {
    "price-asc": "price ASC", "price-desc": "price DESC", "new": "id DESC", "name": "name ASC",
  };
  const orderBy = sortMap[sp.sort || ""] || "id DESC";
  const perPage = 24;
  const page = Math.max(1, Number(sp.page) || 1);

  let items: Product[] = [];
  let categories: { category: string }[] = [];
  let total = 0;
  try {
    const cnt = await query<{ c: number }>(`SELECT COUNT(*) c FROM products WHERE ${where.join(" AND ")}`, params);
    total = Number(cnt[0]?.c || 0);
    items = await query<Product>(`SELECT * FROM products WHERE ${where.join(" AND ")} ORDER BY ${orderBy} LIMIT ? OFFSET ?`, [...params, perPage, (page - 1) * perPage]);
    categories = await query<{ category: string }>("SELECT DISTINCT category FROM products WHERE visible = true ORDER BY category");
  } catch {}

  const pages = Math.max(1, Math.ceil(total / perPage));

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <h1 className="section-title">Collections</h1>
      <p className="section-subtitle">Discover our curated rituals</p>

      <form className="mb-10 grid sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-darkgray p-5 rounded-xl border border-gold/15">
        <input name="search" defaultValue={sp.search} placeholder="Search..." className="bg-black/50 border border-gold/25 rounded-md px-4 py-2 text-sm" />
        <select name="category" defaultValue={sp.category || ""} className="bg-black/50 border border-gold/25 rounded-md px-4 py-2 text-sm">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.category} value={c.category}>{c.category}</option>)}
        </select>
        <input name="min_price" type="number" placeholder="Min price" defaultValue={sp.min_price} className="bg-black/50 border border-gold/25 rounded-md px-4 py-2 text-sm" />
        <input name="max_price" type="number" placeholder="Max price" defaultValue={sp.max_price} className="bg-black/50 border border-gold/25 rounded-md px-4 py-2 text-sm" />
        <select name="sort" defaultValue={sp.sort || "new"} className="bg-black/50 border border-gold/25 rounded-md px-4 py-2 text-sm">
          <option value="new">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name">Name</option>
        </select>
        <button className="col-span-full sm:col-auto lg:col-span-5 btn-gold !py-3 !text-sm">Apply</button>
      </form>

      {items.length === 0 ? (
        <p className="text-center py-24 opacity-70">No products match your filters.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      )}

      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-12">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => {
            const params = new URLSearchParams({ ...sp, page: String(n) } as Record<string, string>);
            return (
              <Link key={n} href={`/shop?${params}`} className={`w-10 h-10 rounded-full flex items-center justify-center border ${n === page ? "bg-gold text-black border-gold" : "border-gold/25 hover:border-gold"}`}>{n}</Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
