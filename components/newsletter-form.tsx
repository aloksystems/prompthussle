"use client";

import { useState } from "react";
import { toast } from "sonner";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function subscribe(event: React.FormEvent) {
    event.preventDefault();
    if (busy || done) return;
    setBusy(true);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not subscribe.");
      setDone(true);
      setEmail("");
      toast.success("You're subscribed! Check your inbox for a welcome note.");
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Could not subscribe.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={subscribe} className="flex flex-col gap-2 sm:flex-row">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="you@example.com"
        disabled={busy || done}
        className="h-11 w-full rounded-full border border-border bg-background px-4 text-sm outline-none transition focus:border-[var(--primary)] sm:max-w-[240px]"
      />
      <button
        type="submit"
        disabled={busy || done}
        className="h-11 shrink-0 rounded-full bg-[var(--primary)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--primary-hover)] disabled:opacity-60"
      >
        {done ? "Subscribed ✓" : busy ? "Subscribing…" : "Subscribe"}
      </button>
    </form>
  );
}
