import Link from "next/link";

export default function BecomeSeller() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <h1 className="section-title">Join Our Network</h1>
      <p className="section-subtitle">Partner with Rancorous for private label, bulk orders, and brand collaborations.</p>
      <div className="grid md:grid-cols-3 gap-6 mt-12">
        {[
          { t: "Private Label", b: "Custom formulations with your branding, manufactured to luxury spec." },
          { t: "Bulk Export", b: "Wholesale Himalayan ingredients with full export compliance." },
          { t: "Hotel & Ritual", b: "Boutique amenity programs and spiritual essentials kits." },
        ].map((c) => (
          <div key={c.t} className="bg-darkgray border border-gold/20 rounded-2xl p-8 hover:border-gold transition-all">
            <h3 className="font-serif text-2xl text-gold mb-3">{c.t}</h3>
            <p className="text-sm opacity-90">{c.b}</p>
          </div>
        ))}
      </div>
      <div className="text-center mt-12">
        <Link href="/contact" className="btn-gold">Begin the Conversation</Link>
      </div>
    </div>
  );
}
