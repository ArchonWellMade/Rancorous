import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { one, query } from "@/lib/db";
import { legacyAsset, formatPriceNPR, formatPriceAUD } from "@/lib/utils";
import type { Product, ProductImage } from "@/lib/types";
import AddToCartClient from "./AddToCartClient";

export const revalidate = 120;

export default async function ProductPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const p = await one<Product>("SELECT * FROM products WHERE id = ? AND visible = true", [Number(id)]);
  if (!p) notFound();
  const images = await query<ProductImage>("SELECT * FROM product_images WHERE product_id = ? ORDER BY display_order ASC", [p.id]);
  const related = await query<Product>("SELECT * FROM products WHERE category = ? AND id != ? AND visible = true LIMIT 4", [p.category, p.id]);
  const gallery = images.length ? images.map((i) => i.image_path) : [p.image];

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <nav className="text-sm opacity-70 mb-8"><Link href="/" className="hover:text-gold">Home</Link> / <Link href="/shop" className="hover:text-gold">Collections</Link> / <span>{p.name}</span></nav>

      <div className="grid lg:grid-cols-2 gap-12">
        <div>
          <div className="aspect-square rounded-2xl overflow-hidden bg-darkgray border border-gold/15">
            <Image src={legacyAsset(gallery[0])} alt={p.name} width={800} height={800} className="w-full h-full object-cover" unoptimized priority />
          </div>
          {gallery.length > 1 && (
            <div className="grid grid-cols-5 gap-3 mt-4">
              {gallery.map((g, i) => (
                <div key={i} className="aspect-square rounded-md overflow-hidden border border-gold/20 hover:border-gold cursor-pointer">
                  <Image src={legacyAsset(g)} alt="" width={150} height={150} className="w-full h-full object-cover" unoptimized />
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          {p.badge && <span className="inline-block bg-gold text-black text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-4">{p.badge}</span>}
          <p className="text-sm uppercase tracking-widest text-gold-light/70 mb-2">{p.category}</p>
          <h1 className="font-serif text-4xl md:text-5xl text-gold mb-6">{p.name}</h1>
          <div className="flex items-baseline gap-4 mb-6">
            <span className="text-3xl font-semibold text-lightgray">{formatPriceNPR(p.price)}</span>
            {p.original_price && p.original_price > p.price && (
              <span className="text-xl line-through opacity-60">{formatPriceNPR(p.original_price)}</span>
            )}
            <span className="text-sm opacity-70">≈ {formatPriceAUD(p.price)}</span>
          </div>
          <p className="text-lightgray/90 leading-relaxed mb-8 whitespace-pre-line">{p.description}</p>
          <div className="flex items-center gap-3 mb-8 text-sm">
            <span className={`w-2 h-2 rounded-full ${p.stock > 0 ? "bg-green-500" : "bg-red-500"}`} />
            <span>{p.stock > 0 ? `In stock (${p.stock} left)` : "Out of stock"}</span>
          </div>
          <AddToCartClient product={p} />
          <div className="mt-10 pt-10 border-t border-gold/15 grid grid-cols-3 gap-6 text-center text-xs">
            {[["fa-truck", "Free shipping"], ["fa-shield-alt", "Authenticity guaranteed"], ["fa-undo", "30-day returns"]].map(([i, t]) => (
              <div key={t}><i className={`fas ${i} text-gold text-2xl block mb-2`} />{t}</div>
            ))}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="section-title">You may also love</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8">
            {related.map((r) => (
              <Link key={r.id} href={`/shop/${r.id}`} className="group block">
                <div className="aspect-square rounded-xl overflow-hidden bg-darkgray mb-3">
                  <Image src={legacyAsset(r.image)} alt={r.name} width={400} height={400} className="w-full h-full object-cover group-hover:scale-110 transition-transform" unoptimized />
                </div>
                <h3 className="font-serif text-gold">{r.name}</h3>
                <p className="text-sm">{formatPriceNPR(r.price)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
