"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { authenticatedFetch } from "@/lib/auth-client";

type Analytics = {
  totalPrompts: number;
  approvedPrompts: number;
  pendingPrompts: number;
  copiesTotal: number;
  copiesLast7Days: number;
  viewsTotal: number;
  latestPending: { id: string; title: string; slug: string; createdAt: string; author: { name: string | null; email: string } | null }[];
  topPrompts: { id: string; title: string; copyCount: number; festival: { name: string } }[];
  topFestivals: { slug: string; name: string; _count: { prompts: number } }[];
};

export function AdminOverview() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await authenticatedFetch("/api/admin/analytics");
        const result = await response.json() as Analytics & { error?: string };
        if (!response.ok) throw new Error(result.error ?? "Could not load analytics.");
        if (active) setAnalytics(result);
      } catch (reason) {
        if (active) {
          const message = reason instanceof Error ? reason.message : "Could not load analytics.";
          setError(message);
          toast.error(message);
        }
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  if (error) {
    return <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</p>;
  }
  if (!analytics) {
    return <p className="text-sm text-muted">Loading overview…</p>;
  }

  const cards = [
    { label: "Total prompts", value: analytics.totalPrompts },
    { label: "Approved", value: analytics.approvedPrompts },
    { label: "Pending review", value: analytics.pendingPrompts },
    { label: "Copies (7d)", value: analytics.copiesLast7Days },
    { label: "All-time copies", value: analytics.copiesTotal },
    { label: "All-time views", value: analytics.viewsTotal },
  ];

  return (
    <div className="grid gap-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-border bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{card.label}</p>
            <p className="mt-1 font-heading text-3xl font-bold">{card.value.toLocaleString()}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold">Awaiting review</h2>
            <Link href="/admin/prompts?tab=PENDING" className="text-sm font-semibold text-primary hover:underline">Review all →</Link>
          </div>
          {analytics.latestPending.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No pending prompts. All caught up!</p>
          ) : (
            <ul className="mt-3 grid gap-2">
              {analytics.latestPending.map((prompt) => (
                <li key={prompt.id} className="flex items-center justify-between gap-3 rounded-lg bg-stone-50 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{prompt.title}</p>
                    <p className="text-xs text-muted">by {prompt.author?.name ?? prompt.author?.email ?? "Guest"} · {new Date(prompt.createdAt).toLocaleDateString()}</p>
                  </div>
                  <Link href={`/admin/prompts?tab=PENDING`} className="shrink-0 text-xs font-semibold text-primary">Review</Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-white p-5">
          <h2 className="font-heading text-base font-semibold">Top prompts by copies</h2>
          <ul className="mt-3 grid gap-2">
            {analytics.topPrompts.map((prompt) => (
              <li key={prompt.id} className="flex items-center justify-between gap-3 rounded-lg bg-stone-50 px-3 py-2.5">
                <p className="min-w-0 truncate text-sm font-medium">{prompt.title}</p>
                <span className="shrink-0 text-xs text-muted">{prompt.copyCount} copies</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
