"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authenticatedFetch } from "@/lib/auth-client";

type Analytics = {
  copiesLast7Days: number;
  pendingPrompts: number;
  topPrompts: { id: string; title: string; copyCount: number; festival: { name: string } }[];
  topFestivals: { slug: string; name: string; _count: { prompts: number } }[];
};

export function AdminAnalytics() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadAnalytics() {
    if (analytics) {
      setAnalytics(null);
      return;
    }
    setLoading(true);
    try {
      const response = await authenticatedFetch("/api/admin/analytics");
      const result = await response.json() as Analytics & { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not load analytics.");
      setAnalytics(result);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load analytics.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={loadAnalytics} disabled={loading} className="text-sm font-semibold text-primary hover:underline disabled:opacity-60">
        {loading ? "Loading analytics…" : analytics ? "Hide API analytics ↑" : "View API analytics →"}
      </button>
      {analytics && <div className="mt-4 grid gap-3 rounded-xl border border-border bg-white p-4 text-sm sm:grid-cols-2">
        <p><strong>{analytics.copiesLast7Days}</strong> copies in the last 7 days</p>
        <p><strong>{analytics.pendingPrompts}</strong> prompts awaiting review</p>
        <div><h2 className="font-semibold">Top prompts</h2><ol className="mt-2 grid gap-1">{analytics.topPrompts.slice(0, 5).map((prompt) => <li key={prompt.id}>{prompt.title} · {prompt.copyCount} copies</li>)}</ol></div>
        <div><h2 className="font-semibold">Festival prompt counts</h2><ol className="mt-2 grid gap-1">{analytics.topFestivals.slice(0, 5).map((festival) => <li key={festival.slug}>{festival.name} · {festival._count.prompts}</li>)}</ol></div>
      </div>}
    </div>
  );
}
