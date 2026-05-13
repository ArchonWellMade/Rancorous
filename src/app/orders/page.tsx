import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { formatPriceNPR } from "@/lib/utils";
import Link from "next/link";

type OrderRow = { id: number; total_amount: number; status: string; order_date: string; item_count: number; tracking_number: string | null };

export default async function OrdersPage() {
  const s = await getSession();
  if (!s) redirect("/account");
  const orders = await query<OrderRow>(
    "SELECT id, total_amount, status, order_date, item_count, tracking_number FROM orders WHERE user_id = ? ORDER BY id DESC",
    [s.id]
  );

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-500/20 text-yellow-300",
    processing: "bg-blue-500/20 text-blue-300",
    shipped: "bg-purple-500/20 text-purple-300",
    delivered: "bg-green-500/20 text-green-300",
    cancelled: "bg-red-500/20 text-red-300",
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <h1 className="section-title">My Orders</h1>
      {orders.length === 0 ? (
        <div className="text-center py-16">
          <p className="opacity-70 mb-6">You haven&apos;t placed any orders yet.</p>
          <Link href="/shop" className="btn-gold">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4 mt-10">
          {orders.map((o) => (
            <div key={o.id} className="bg-darkgray border border-gold/15 rounded-xl p-5 flex flex-wrap gap-4 justify-between items-center">
              <div>
                <p className="font-serif text-xl text-gold">Order #{o.id}</p>
                <p className="text-xs opacity-70">{new Date(o.order_date).toLocaleString()} · {o.item_count} item(s)</p>
                {o.tracking_number && <p className="text-xs mt-1">Tracking: <span className="text-gold">{o.tracking_number}</span></p>}
              </div>
              <div className="text-right">
                <p className="font-semibold text-lg">{formatPriceNPR(o.total_amount)}</p>
                <span className={`inline-block mt-1 text-xs uppercase tracking-wider px-3 py-1 rounded-full ${statusColor[o.status] || "bg-white/10"}`}>{o.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
