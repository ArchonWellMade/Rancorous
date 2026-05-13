import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { query, exec } from "@/lib/db";
import type { Product, Order } from "@/lib/types";
import { formatPriceNPR } from "@/lib/utils";
import AdminProductForm from "./AdminProductForm";

const ADMIN_COOKIE = "rancorous_admin";

async function isAdmin() {
  const c = await cookies();
  return c.get(ADMIN_COOKIE)?.value === "1";
}

async function loginAction(formData: FormData) {
  "use server";
  const u = formData.get("username");
  const p = formData.get("password");
  if (u === (process.env.ADMIN_USERNAME || "admin") && p === (process.env.ADMIN_PASSWORD || "admin123")) {
    const c = await cookies();
    c.set(ADMIN_COOKIE, "1", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
  }
  redirect("/admin");
}

async function logoutAction() {
  "use server";
  const c = await cookies();
  c.delete(ADMIN_COOKIE);
  redirect("/admin");
}

async function deleteProductAction(formData: FormData) {
  "use server";
  if (!(await isAdmin())) return;
  const id = Number(formData.get("id"));
  await exec("DELETE FROM products WHERE id = ?", [id]);
  redirect("/admin");
}

export default async function Admin() {
  if (!(await isAdmin())) {
    return (
      <div className="max-w-md mx-auto px-6 py-24">
        <h1 className="section-title">Admin</h1>
        <form action={loginAction} className="bg-darkgray border border-gold/20 rounded-2xl p-8 space-y-4 mt-8">
          <input required name="username" placeholder="Username" className="w-full bg-black/50 border border-gold/25 rounded-md px-4 py-3" />
          <input required name="password" type="password" placeholder="Password" className="w-full bg-black/50 border border-gold/25 rounded-md px-4 py-3" />
          <button className="btn-gold w-full !py-3">Sign In</button>
        </form>
      </div>
    );
  }

  const products = await query<Product>("SELECT * FROM products ORDER BY id DESC LIMIT 50");
  const orders = await query<Order>("SELECT id, user_id, total_amount, status, order_date, item_count FROM orders ORDER BY id DESC LIMIT 25");

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      <div className="flex justify-between items-center mb-8">
        <h1 className="font-serif text-4xl text-gold">Admin Panel</h1>
        <form action={logoutAction}><button className="text-sm hover:text-gold">Sign out</button></form>
      </div>

      <section className="mb-12">
        <h2 className="font-serif text-2xl text-gold mb-4">Add Product</h2>
        <AdminProductForm />
      </section>

      <section className="mb-12">
        <h2 className="font-serif text-2xl text-gold mb-4">Recent Orders</h2>
        <div className="bg-darkgray border border-gold/15 rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-black/40 text-gold uppercase text-xs tracking-wider"><tr><th className="p-3 text-left">#</th><th className="p-3 text-left">User</th><th className="p-3 text-left">Total</th><th className="p-3 text-left">Items</th><th className="p-3 text-left">Status</th><th className="p-3 text-left">Date</th></tr></thead>
            <tbody>{orders.map((o) => (
              <tr key={o.id} className="border-t border-gold/10"><td className="p-3">{o.id}</td><td className="p-3">{o.user_id}</td><td className="p-3">{formatPriceNPR(o.total_amount)}</td><td className="p-3">{o.item_count}</td><td className="p-3">{o.status}</td><td className="p-3">{new Date(o.order_date).toLocaleDateString()}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="font-serif text-2xl text-gold mb-4">Products ({products.length})</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <div key={p.id} className="bg-darkgray border border-gold/15 rounded-xl p-4">
              <p className="font-serif text-gold">{p.name}</p>
              <p className="text-xs opacity-70">{p.category} · Stock: {p.stock}</p>
              <p className="font-semibold mt-1">{formatPriceNPR(p.price)}</p>
              <form action={deleteProductAction} className="mt-3">
                <input type="hidden" name="id" value={p.id} />
                <button className="text-xs text-red-400 hover:text-red-300">Delete</button>
              </form>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
