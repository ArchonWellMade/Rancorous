"use client";
import { useState } from "react";
import { toast } from "sonner";
import type { User } from "@/lib/types";

export default function ProfileForm({ user }: { user: User }) {
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fd = Object.fromEntries(new FormData(e.currentTarget).entries());
    const r = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fd) });
    setBusy(false);
    if (r.ok) toast.success("Profile updated");
    else toast.error("Failed to update");
  }

  return (
    <form onSubmit={submit} className="bg-darkgray border border-gold/20 rounded-2xl p-8 space-y-4 mt-8">
      {[
        ["fullname", "Full Name", user.fullname || ""],
        ["username", "Username", user.username],
        ["email", "Email", user.email],
        ["phone", "Phone", user.phone || ""],
        ["address", "Address", user.address || ""],
      ].map(([n, l, v]) => (
        <label key={n} className="block">
          <span className="text-xs uppercase tracking-wider opacity-80">{l}</span>
          <input name={n} defaultValue={v} className="mt-1 w-full bg-black/50 border border-gold/25 rounded-md px-4 py-3 focus:outline-none focus:border-gold" />
        </label>
      ))}
      <button disabled={busy} className="btn-gold w-full !py-3 disabled:opacity-60">{busy ? "Saving..." : "Save Changes"}</button>
    </form>
  );
}
