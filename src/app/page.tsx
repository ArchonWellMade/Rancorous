import Image from "next/image";
import Link from "next/link";
import { query } from "@/lib/db";
import { legacyAsset } from "@/lib/utils";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/types";

export const revalidate = 300;

export default async function HomePage() {
  let featured: Product[] = [];
  try {
    featured = await query<Product>(
      "SELECT * FROM products WHERE visible = true ORDER BY id DESC LIMIT 8"
    );
  } catch { /* DB might be down on first run */ }

  return (
    <>
      {/* Hero */}
      <section className="relative h-screen w-full overflow-hidden flex items-center justify-center text-center">
        <div className="absolute inset-0">
          <Image src={legacyAsset("shilajit_desktop.jpg")} alt="" fill priority sizes="100vw" className="object-cover scale-110" unoptimized />
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/50 to-black/95" />
        </div>
        <div className="relative z-10 max-w-3xl px-6 animate-fade-in">
          <h1 className="font-serif text-[clamp(2.5rem,7vw,5rem)] font-semibold text-gold leading-[1.05] mb-6 drop-shadow-[0_2px_10px_rgba(0,0,0,.7)]">
            <span className="wednesday-font">Rancorous</span> — Highest in the World.
          </h1>
          <p className="text-lg md:text-xl text-lightgray mb-10 max-w-xl mx-auto font-light">
            Pure elements. Himalayan ritual. Natural luxury.
          </p>
          <Link href="/shop" className="btn-gold">Shop Rituals</Link>
        </div>
        <div className="absolute bottom-10 text-xs tracking-widest opacity-70">
          No plastic • Natural materials • Luxury grade
        </div>
        <a href="#services" className="absolute bottom-7 left-1/2 -translate-x-1/2 text-gold text-2xl animate-bounce-y z-10" aria-label="Scroll down"><i className="fas fa-chevron-down" /></a>
      </section>

      {/* Services */}
      <section id="services" className="bg-onyx py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="section-title">From <span className="wednesday-font">Rancorous</span> To World</h2>
          <p className="section-subtitle italic font-semibold">Sewa nai Dharma ho</p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: "fa-spa", title: "Natural Product Crafting", body: "From Shilajit to wild garlic oil, we craft ritual-grade products using ancient Himalayan wisdom.", list: ["Ayurvedic soap, oil, body butter", "Mad honey, Silajit, Satuadi", "Herbal teas and tinctures"] },
              { icon: "fa-globe-asia", title: "Bulk & Export Supply", body: "Direct-from-source Himalayan goods. Rare, high-quality Nepali ingredients, ethically sourced.", list: ["Shilajit, Yarsagumba, Morels", "Panch Aule, Seto Chini, Brahmi", "Full export service & compliance"] },
              { icon: "fa-hotel", title: "Hotel & Ritual Supply", body: "Boutique amenities for hotels & temples. Luxury wellness kits and spiritual essentials.", list: ["Shampoo, incense, copper tools", "QR-coded transparency", "Trusted by Hotel Traditional & more"] },
            ].map((c) => (
              <div key={c.title} className="bg-gradient-to-b from-[#0c0c0c] to-black border border-white/5 hover:border-gold rounded-[18px] p-10 transition-all hover:-translate-y-2 hover:shadow-[0_10px_30px_rgba(0,0,0,.4)] text-center">
                <i className={`fas ${c.icon} text-4xl text-gold mb-6`} />
                <h3 className="font-serif text-2xl text-gold mb-4">{c.title}</h3>
                <p className="text-lightgray/90 mb-6">{c.body}</p>
                <ul className="text-left text-sm mb-6 space-y-1">
                  {c.list.map((l) => <li key={l} className="flex"><span className="text-gold mr-2">•</span>{l}</li>)}
                </ul>
                <Link href="/contact" className="text-gold font-serif inline-flex items-center group">Begin <i className="fas fa-arrow-right ml-2 group-hover:translate-x-2 transition-transform" /></Link>
              </div>
            ))}
          </div>
          <div className="max-w-3xl mx-auto mt-20 pt-10 text-center border-t border-gold/20">
            <h3 className="font-serif text-3xl text-gold mb-3">We&apos;re not just a brand. We&apos;re a movement.</h3>
            <p className="text-lightgray/90">Every product is ethically made, plastic-free, and infused with purpose — from our <span className="wednesday-font">Rancorous</span> warehouse in Dillibazzar to shelves around the world.</p>
          </div>
        </div>
      </section>

      {/* Featured products */}
      {featured.length > 0 && (
        <section className="bg-black py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <h2 className="section-title">Featured Rituals</h2>
            <p className="section-subtitle">A curated selection from our latest collection</p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {featured.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
            <div className="text-center mt-12"><Link href="/shop" className="btn-gold">View All Collections</Link></div>
          </div>
        </section>
      )}

      {/* Features */}
      <section className="bg-onyx py-32 px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div className="relative rounded-[18px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,.3)]">
            <Image src={legacyAsset("background1.png")} alt="Premium wellness products" width={800} height={1000} className="w-full h-auto hover:scale-105 transition-transform duration-[8s]" unoptimized />
          </div>
          <div>
            <h2 className="section-title text-left lg:text-left">Why Choose <span className="wednesday-font">Rancorous</span></h2>
            <p className="text-lightgray/90 mb-10">We set the standard for excellence in the wellness industry.</p>
            <div className="space-y-8">
              {[
                ["fa-award", "Traditional Wisdom", "Centuries-old Ayurvedic and Himalayan herbal traditions, perfected by Rancorous."],
                ["fa-leaf", "Organic & Sustainable", "Finest organic ingredients with full transparency from seed to shelf."],
                ["fa-globe-asia", "Global Standards", "All Rancorous products meet international quality and safety standards."],
                ["fa-hands-helping", "Ethical Partnerships", "Direct partnerships with local harvesters and communities for fair trade."],
              ].map(([icon, title, body]) => (
                <div key={title} className="flex gap-5 group">
                  <i className={`fas ${icon} text-3xl text-gold mt-1 group-hover:scale-110 group-hover:rotate-6 transition-transform`} />
                  <div>
                    <h3 className="font-serif text-xl text-gold mb-1">{title}</h3>
                    <p className="text-lightgray/90">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 px-6 bg-gold text-black text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-[clamp(2rem,5vw,3.2rem)] font-semibold mb-6">Ready to Elevate Your Wellness Journey with <span className="wednesday-font">Rancorous</span>?</h2>
          <p className="text-lg mb-10 opacity-90">Join thousands of satisfied customers and partners who trust Rancorous for premium wellness solutions.</p>
          <Link href="/contact" className="btn-outline">Get In Touch</Link>
        </div>
      </section>
    </>
  );
}
