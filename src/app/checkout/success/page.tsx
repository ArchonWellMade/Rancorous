import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export default async function Success(props: { searchParams: Promise<{ session_id?: string }> }) {
  const sp = await props.searchParams;
  return (
    <div className="max-w-2xl mx-auto px-6 py-32 text-center">
      <CheckCircle2 size={80} className="mx-auto text-gold mb-6" />
      <h1 className="font-serif text-4xl text-gold mb-4">Thank you for your order</h1>
      <p className="opacity-80 mb-8">Your payment was successful and we&apos;re preparing your ritual with care.</p>
      {sp.session_id && <p className="text-xs opacity-60 mb-8">Reference: {sp.session_id}</p>}
      <div className="flex justify-center gap-4">
        <Link href="/orders" className="btn-gold">View My Orders</Link>
        <Link href="/shop" className="btn-outline !text-gold !border-gold/40">Continue Shopping</Link>
      </div>
    </div>
  );
}
