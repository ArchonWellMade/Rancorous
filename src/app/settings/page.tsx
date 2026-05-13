import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import Link from "next/link";

export default async function Settings() {
  const u = await getCurrentUser();
  if (!u) redirect("/account");
  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <h1 className="section-title">Settings</h1>
      <div className="bg-darkgray border border-gold/20 rounded-2xl p-8 mt-8 space-y-4">
        <Link href="/profile" className="block p-4 rounded-lg hover:bg-gold/10 border border-gold/10">Edit Profile →</Link>
        <Link href="/orders" className="block p-4 rounded-lg hover:bg-gold/10 border border-gold/10">My Orders →</Link>
        <Link href="/wishlist" className="block p-4 rounded-lg hover:bg-gold/10 border border-gold/10">Wishlist →</Link>
        <form action="/api/auth/logout" method="post">
          <button className="w-full text-left p-4 rounded-lg hover:bg-red-500/10 border border-red-500/20 text-red-400">Sign Out</button>
        </form>
      </div>
    </div>
  );
}
