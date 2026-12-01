"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { authenticatedFetch, getAuthClient } from "@/lib/auth-client";

export function FavoriteButton({ promptId, initial = false, className = "" }: { promptId: string; initial?: boolean; className?: string }) {
  const [saved, setSaved] = useState(initial);
  const [busy, setBusy] = useState(false);
  async function toggle() {
    try {
      const { data, error } = await getAuthClient().getSession();
      if (error) throw error;
      if (!data?.user) {
        window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not verify your sign-in status.");
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const response = await authenticatedFetch(`/api/favourites/${promptId}`, { method: saved ? "DELETE" : "POST" });
      if (response.status === 401) {
        window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      if (!response.ok) throw new Error("Could not update your saved prompts.");
      setSaved(!saved);
      toast.success(saved ? "Removed from My Prompts" : "Saved to My Prompts");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update your saved prompts.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={toggle} disabled={busy} aria-label={saved ? "Remove from favourites" : "Save to favourites"} aria-pressed={saved} className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white transition hover:border-[#dfbcb4] hover:text-primary disabled:opacity-50 ${className}`}>
      <Heart size={19} className={saved ? "fill-primary text-primary" : ""} />
    </button>
  );
}
