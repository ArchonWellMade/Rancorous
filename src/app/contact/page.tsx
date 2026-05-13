"use client";
import { useState } from "react";
import { toast } from "sonner";

export default function ContactPage() {
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fd = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...fd, consent: !!fd.consent }) });
    setBusy(false);
    if (r.ok) { toast.success("Message sent. We'll be in touch."); (e.target as HTMLFormElement).reset(); }
    else toast.error("Failed to send");
  }
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="section-title">Begin the Conversation</h1>
      <p className="section-subtitle">Reach out for partnership inquiries, custom formulations, or any questions.</p>
      <form onSubmit={submit} className="bg-darkgray border border-gold/20 rounded-2xl p-8 space-y-4 mt-8">
        <div className="grid sm:grid-cols-2 gap-4">
          <input required name="name" placeholder="Full Name" className="bg-black/50 border border-gold/25 rounded-md px-4 py-3" />
          <input required name="email" type="email" placeholder="Email Address" className="bg-black/50 border border-gold/25 rounded-md px-4 py-3" />
          <input name="phone" placeholder="Phone (optional)" className="bg-black/50 border border-gold/25 rounded-md px-4 py-3" />
          <input required name="subject" placeholder="Subject" className="bg-black/50 border border-gold/25 rounded-md px-4 py-3" />
        </div>
        <textarea required name="message" rows={6} placeholder="Your message..." className="w-full bg-black/50 border border-gold/25 rounded-md px-4 py-3" />
        <label className="flex items-center gap-2 text-sm opacity-80"><input type="checkbox" name="consent" /> I consent to be contacted.</label>
        <button disabled={busy} className="btn-gold w-full !py-3 disabled:opacity-60">{busy ? "Sending..." : "Send Message"}</button>
      </form>
    </div>
  );
}
