import Link from "next/link";

const sections = [
  { title: "Explore", links: [["Home","/"], ["Collections","/shop"], ["Our Story","/aboutus"], ["Wellness Journal","/blog"]] },
  { title: "Services", links: [["Private Label","/becomeaseller"], ["Bulk Orders","/becomeaseller"], ["Brand Partnerships","/becomeaseller"], ["Custom Formulations","/contact"], ["Consultation","/contact"]] },
  { title: "Support", links: [["Contact Us","/contact"], ["FAQ","/contact"], ["Shipping Policy","/contact"], ["Returns","/contact"]] },
] as const;

export default function SiteFooter() {
  return (
    <footer className="relative bg-black pt-20 mt-20 overflow-hidden">
      <svg className="absolute top-0 left-0 w-full h-24 rotate-180" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <path fill="#121212" d="M0,160L48,154.7C96,149,192,139,288,154.7C384,171,480,213,576,208C672,203,768,149,864,149.3C960,149,1056,203,1152,213.3C1248,224,1344,192,1392,176L1440,160L1440,320L0,320Z" />
      </svg>
      <div className="relative z-10 max-w-7xl mx-auto px-6 pb-12">
        <div className="grid gap-12 md:grid-cols-[2fr_3fr_2fr] pb-12 border-b border-gold/10">
          <div>
            <h3 className="font-serif text-4xl font-semibold text-gold mb-2">RANCOROUS</h3>
            <p className="text-sm opacity-80 mb-6">Premium Wellness Solutions</p>
            <div className="flex gap-3">
              {[["instagram","https://www.instagram.com/rancorous.store/"],["facebook-f","https://www.facebook.com/profile.php?id=100069774386482"]].map(([icon, href]) => (
                <a key={icon} href={href} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-gold/10 text-gold flex items-center justify-center hover:bg-gold hover:text-black transition-all hover:-translate-y-1"><i className={`fab fa-${icon}`} /></a>
              ))}
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-8">
            {sections.map((s) => (
              <div key={s.title}>
                <h4 className="font-serif text-xl text-gold mb-5 pb-2 relative after:absolute after:left-0 after:bottom-0 after:w-10 after:h-px after:bg-gold">{s.title}</h4>
                <ul className="space-y-2">
                  {s.links.map(([l, h]) => (
                    <li key={l}><Link href={h} className="text-sm hover:text-gold transition-colors">{l}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div>
            <h4 className="font-serif text-xl text-gold mb-5">Join Our Community</h4>
            <p className="text-sm opacity-80 mb-5">Subscribe for exclusive offers, wellness tips, and early access to new products.</p>
            <form className="relative">
              <input type="email" required placeholder="Your email address" className="w-full bg-white/5 border border-gold/25 rounded-full px-5 py-3 text-sm focus:outline-none focus:border-gold" />
              <button type="submit" className="absolute right-1.5 top-1.5 w-10 h-10 bg-gold text-black rounded-full hover:bg-black hover:text-gold transition-all"><i className="fas fa-paper-plane" /></button>
            </form>
          </div>
        </div>
        <div className="pt-8 flex flex-col md:flex-row gap-4 justify-between items-center text-xs opacity-70">
          <p>© {new Date().getFullYear()} Rancorous Wellness. All rights reserved.</p>
          <div className="flex gap-6 text-xl text-lightgray">
            <i className="fab fa-cc-visa" /><i className="fab fa-cc-mastercard" /><i className="fab fa-cc-paypal" /><i className="fab fa-cc-apple-pay" />
          </div>
        </div>
      </div>
      <a href="https://wa.me/61480344334" target="_blank" rel="noreferrer" aria-label="WhatsApp" className="fixed bottom-7 right-7 w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center text-3xl shadow-[0_4px_20px_rgba(37,211,102,.3)] hover:scale-110 transition-all z-50"><i className="fab fa-whatsapp" /></a>
    </footer>
  );
}
