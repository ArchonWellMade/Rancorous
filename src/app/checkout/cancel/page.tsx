import Link from "next/link";
import { XCircle } from "lucide-react";

export default function Cancel() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-32 text-center">
      <XCircle size={80} className="mx-auto text-red-500 mb-6" />
      <h1 className="font-serif text-4xl text-gold mb-4">Payment cancelled</h1>
      <p className="opacity-80 mb-8">No charge was made. Your cart is still intact.</p>
      <Link href="/cart" className="btn-gold">Return to Cart</Link>
    </div>
  );
}
