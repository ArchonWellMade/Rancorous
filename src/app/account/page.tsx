"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function AccountPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fd = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const r = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fd) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Failed");
      toast.success(mode === "login" ? "Welcome back" : "Account created");
      router.push("/");
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message);
    } finally { setBusy(false); }
  }

  return (
    <div className="max-w-md mx-auto px-6 py-20">
      <div className="bg-darkgray border border-gold/20 rounded-2xl p-8">
        <div className="flex gap-2 mb-8 bg-black/40 rounded-full p-1">
          {(["login", "register"] as const).map((m) => (
            <button key={m} onClick={() => setMode(m)} className={`flex-1 py-2 rounded-full text-sm font-serif uppercase tracking-wider transition-all ${mode === m ? "bg-gold text-black" : "text-lightgray/70 hover:text-gold"}`}>
              {m === "login" ? "Sign In" : "Sign Up"}
            </button>
          ))}
        </div>
        <h1 className="font-serif text-3xl text-gold mb-2 text-center">{mode === "login" ? "Welcome Back" : "Begin Your Journey"}</h1>
        <p className="text-center text-sm opacity-70 mb-8">{mode === "login" ? "Sign in to access your rituals" : "Create an account to start"}</p>
        <form onSubmit={submit} className="space-y-4">
          {mode === "register" && (
            <>
              <input required name="fullname" placeholder="Full name" className="w-full bg-black/50 border border-gold/25 rounded-md px-4 py-3 focus:outline-none focus:border-gold" />
              <input required name="username" placeholder="Username" className="w-full bg-black/50 border border-gold/25 rounded-md px-4 py-3 focus:outline-none focus:border-gold" />
              <input name="phone" placeholder="Phone (optional)" className="w-full bg-black/50 border border-gold/25 rounded-md px-4 py-3 focus:outline-none focus:border-gold" />
            </>
          )}
          <input required type="email" name="email" placeholder="Email address" className="w-full bg-black/50 border border-gold/25 rounded-md px-4 py-3 focus:outline-none focus:border-gold" />
          <input required type="password" name="password" placeholder="Password" minLength={6} className="w-full bg-black/50 border border-gold/25 rounded-md px-4 py-3 focus:outline-none focus:border-gold" />
          <button disabled={busy} className="btn-gold w-full !py-3 disabled:opacity-60">{busy ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}</button>
        </form>
      </div>
    </div>
  );
}
