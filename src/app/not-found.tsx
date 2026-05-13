import Link from "next/link";
export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-6 py-32 text-center">
      <h1 className="font-serif text-7xl text-gold mb-4">404</h1>
      <p className="opacity-80 mb-8">This page wandered off the Himalayan trail.</p>
      <Link href="/" className="btn-gold">Return Home</Link>
    </div>
  );
}
