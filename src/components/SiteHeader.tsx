"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Search, Heart, ShoppingCart, User as UserIcon, Menu, X, ChevronDown } from "lucide-react";
import { useCart, useWishlist } from "@/lib/cart-store";
import { legacyAsset } from "@/lib/utils";
import type { User } from "@/lib/types";

type Props = { user: User | null };

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Collections" },
  { href: "/aboutus", label: "Our Story" },
  { href: "/blog", label: "Chronicles" },
];

export default function SiteHeader({ user }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [acctOpen, setAcctOpen] = useState(false);
  const [enquireOpen, setEnquireOpen] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<{ id: number; name: string; price: number; image: string }[]>([]);
  const [showResults, setShowResults] = useState(false);
  const lastScroll = useRef(0);
  const cartCount = useCart((s) => s.count());
  const wishCount = useWishlist((s) => s.ids.length);
  const syncCart = useCart((s) => s.syncFromServer);
  const syncWish = useWishlist((s) => s.sync);

  useEffect(() => {
    if (user) { syncCart(); syncWish(); }
  }, [user, syncCart, syncWish]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 50);
      setHidden(y > lastScroll.current && y > 120);
      lastScroll.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) { setResults([]); return; }
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search?term=${encodeURIComponent(q.trim())}`);
        if (r.ok) setResults(await r.json());
      } catch {}
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <>
      <header
        className={[
          "fixed top-0 left-0 w-full z-[1000] transition-all duration-500 px-[5%]",
          scrolled ? "bg-black/95 backdrop-blur-lg shadow-[0_5px_30px_rgba(0,0,0,.3)] py-3 border-b border-gold/15" : "bg-transparent py-5",
          hidden ? "-translate-y-full" : "translate-y-0",
        ].join(" ")}
      >
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center shrink-0">
            <Image
              src={legacyAsset("logo.png")}
              alt="RANCOROUS"
              width={130} height={130}
              className="h-[clamp(50px,8vw,110px)] w-auto transition-all drop-shadow-[0_0_8px_rgba(212,175,55,.3)] hover:scale-110 hover:rotate-[360deg] duration-700"
              priority
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-6 xl:gap-10">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href}
                className="font-serif uppercase tracking-wider text-[15px] text-lightgray hover:text-gold relative after:absolute after:left-1/2 after:-translate-x-1/2 after:bottom-0 after:h-px after:w-0 hover:after:w-full after:bg-gold after:transition-all">
                {n.label}
              </Link>
            ))}
            <div className="relative" onMouseEnter={() => setEnquireOpen(true)} onMouseLeave={() => setEnquireOpen(false)}>
              <button className="font-serif uppercase tracking-wider text-[15px] text-lightgray hover:text-gold flex items-center gap-1">
                Enquire <ChevronDown size={14} />
              </button>
              {enquireOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-4 w-56 animate-fade-in">
                  <div className="bg-darkgray border border-gold/25 rounded-md py-2 shadow-2xl">
                    <Link href="/contact" className="block px-5 py-3 hover:bg-gold/10 hover:text-gold hover:pl-7 transition-all">Contact Us</Link>
                    <Link href="/becomeaseller" className="block px-5 py-3 hover:bg-gold/10 hover:text-gold hover:pl-7 transition-all">Become a Seller</Link>
                  </div>
                </div>
              )}
            </div>
          </nav>

          <div className="flex items-center gap-3 md:gap-5 shrink-0">
            {/* Search */}
            <div className={`hidden md:block relative transition-all duration-500 ${searchExpanded ? "w-80" : "w-52"}`}>
              <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) window.location.href = `/shop?search=${encodeURIComponent(q.trim())}`; }}>
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gold-light pointer-events-none" size={16} />
                <input
                  value={q} onChange={(e) => setQ(e.target.value)}
                  onFocus={() => { setSearchExpanded(true); setShowResults(true); }}
                  onBlur={() => setTimeout(() => { setSearchExpanded(false); setShowResults(false); }, 200)}
                  placeholder="Search collections..."
                  className="w-full bg-white/5 border border-gold/25 rounded-full pl-11 pr-4 py-2.5 text-sm text-lightgray placeholder:italic placeholder:text-lightgray/50 focus:outline-none focus:border-gold focus:shadow-[0_0_20px_rgba(212,175,55,.3)]"
                />
              </form>
              {showResults && q.trim().length >= 2 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-darkgray border border-gold/25 rounded-md max-h-96 overflow-y-auto shadow-2xl z-50">
                  {results.length === 0 ? (
                    <div className="p-5 text-center text-gold-light italic font-serif">No products found</div>
                  ) : results.slice(0, 6).map((p) => (
                    <Link key={p.id} href={`/shop/${p.id}`} className="flex items-center gap-3 p-3 border-b border-gold/10 hover:bg-gold/10 hover:pl-5 transition-all">
                      <Image src={legacyAsset(p.image)} alt={p.name} width={50} height={50} className="object-cover border border-gold/25 rounded" unoptimized />
                      <div>
                        <h4 className="text-gold font-serif">{p.name}</h4>
                        <p className="text-xs">रु {Number(p.price).toFixed(2)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link href="/wishlist" className="relative text-lightgray hover:text-gold transition-colors" aria-label="Wishlist">
              <Heart size={22} />
              {wishCount > 0 && <span className="absolute -top-2 -right-2 bg-gold text-black text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-[0_0_10px_rgba(212,175,55,.6)]">{wishCount}</span>}
            </Link>

            <div className="relative">
              {user ? (
                <>
                  <button onClick={() => setAcctOpen((v) => !v)} className="flex items-center gap-2 hover:text-gold">
                    <Image src={legacyAsset(user.profile_pic || user.avatar || "logo.png")} alt="" width={36} height={36} className="rounded-full border-2 border-gold-light object-cover" unoptimized />
                    <ChevronDown size={14} />
                  </button>
                  {acctOpen && (
                    <div className="absolute right-0 top-full mt-3 w-72 bg-darkgray border border-gold/25 rounded-md shadow-2xl animate-fade-in z-50">
                      <div className="p-5 border-b border-gold/15 bg-black/50 flex gap-3 items-center">
                        <Image src={legacyAsset(user.profile_pic || user.avatar || "logo.png")} alt="" width={56} height={56} className="rounded-full border-2 border-gold object-cover" unoptimized />
                        <div>
                          <h4 className="font-serif text-gold">{user.fullname || user.username}</h4>
                          <p className="text-xs break-all">{user.email}</p>
                        </div>
                      </div>
                      {[
                        ["/profile", "My Profile"],
                        ["/orders", "My Orders"],
                        ["/wishlist", "Wishlist"],
                        ["/settings", "Settings"],
                      ].map(([h, l]) => (
                        <Link key={h} href={h} className="block px-5 py-3 hover:bg-gold/10 hover:text-gold hover:pl-7 transition-all">{l}</Link>
                      ))}
                      <form action="/api/auth/logout" method="post"><button className="w-full text-left px-5 py-3 border-t border-gold/15 hover:bg-gold/10 hover:text-gold hover:pl-7 transition-all">Log Out</button></form>
                    </div>
                  )}
                </>
              ) : (
                <Link href="/account" className="text-lightgray hover:text-gold"><UserIcon size={22} /></Link>
              )}
            </div>

            <Link href="/cart" className="relative text-lightgray hover:text-gold" aria-label="Cart">
              <ShoppingCart size={22} />
              {cartCount > 0 && <span className="absolute -top-2 -right-2 bg-gold text-black text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-[0_0_10px_rgba(212,175,55,.6)]">{cartCount}</span>}
            </Link>

            <button className="lg:hidden text-gold" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={26} /></button>
          </div>
        </div>
      </header>

      {/* Mobile */}
      <div className={`lg:hidden fixed inset-0 z-[9999] bg-gradient-to-br from-black/98 to-darkgray/98 backdrop-blur-xl flex flex-col items-center justify-center transition-transform duration-500 ${mobileOpen ? "translate-x-0" : "translate-x-full"}`}>
        <button onClick={() => setMobileOpen(false)} className="absolute top-8 right-8 text-gold hover:rotate-90 transition-transform"><X size={36} /></button>
        <nav className="flex flex-col items-center gap-8">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setMobileOpen(false)} className="font-serif text-2xl text-lightgray hover:text-gold">{n.label}</Link>
          ))}
          <Link href="/contact" onClick={() => setMobileOpen(false)} className="font-serif text-2xl text-lightgray hover:text-gold">Contact</Link>
          <Link href="/becomeaseller" onClick={() => setMobileOpen(false)} className="font-serif text-2xl text-lightgray hover:text-gold">Become a Seller</Link>
          {user ? (
            <>
              <Link href="/profile" onClick={() => setMobileOpen(false)} className="font-serif text-xl text-gold-light">My Profile</Link>
              <Link href="/orders" onClick={() => setMobileOpen(false)} className="font-serif text-xl text-gold-light">My Orders</Link>
              <form action="/api/auth/logout" method="post"><button className="font-serif text-xl text-gold-light">Log Out</button></form>
            </>
          ) : (
            <Link href="/account" onClick={() => setMobileOpen(false)} className="font-serif text-xl text-gold-light">Begin the Conversation</Link>
          )}
        </nav>
      </div>

      {/* spacer */}
      <div className="h-[110px] md:h-[130px]" aria-hidden />
    </>
  );
}
