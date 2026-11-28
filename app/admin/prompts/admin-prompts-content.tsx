"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AdminAnalytics } from "@/app/admin/prompts/admin-analytics";
import { ModerationActions } from "@/app/admin/prompts/moderation-actions";
import { authenticatedFetch, authClient } from "@/lib/auth-client";

type PendingPrompt = {
  id: string;
  title: string;
  promptText: string;
  negativePrompt: string | null;
  exampleImageUrl: string;
  createdAt: string;
  festival: { name: string };
  author: { name: string | null; email: string } | null;
};

export function AdminPromptsContent() {
  const [prompts, setPrompts] = useState<PendingPrompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data: session, error: sessionError } = await authClient.getSession();
        if (sessionError) throw sessionError;
        if (!session?.user) {
          window.location.assign("/login?next=%2Fadmin%2Fprompts");
          return;
        }
        const response = await authenticatedFetch("/api/admin/prompts");
        const result = await response.json() as { prompts?: PendingPrompt[]; error?: string };
        if (!response.ok) throw new Error(result.error ?? "Could not load prompt moderation.");
        if (active) setPrompts(result.prompts ?? []);
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load prompt moderation.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  return (
    <section className="mx-auto max-w-page px-4 py-9 md:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">Admin tools</p><h1 className="mt-1 font-heading text-3xl font-bold">Prompt moderation</h1><p className="mt-2 text-sm text-muted">Review community submissions before they go live.</p></div>
        <AdminAnalytics />
      </div>
      {loading ? <p className="mt-6 text-sm text-muted">Loading pending prompts…</p> : error ? <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</p> : (
        <div className="mt-6 grid gap-4">
          {prompts.length ? prompts.map((prompt) => (
            <article key={prompt.id} className="grid gap-4 rounded-2xl border border-border bg-white p-4 sm:grid-cols-[150px_1fr] sm:p-5">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-stone-100">
                <Image src={prompt.exampleImageUrl} alt={`Submission preview: ${prompt.title}`} fill sizes="150px" className="object-cover" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2"><h2 className="font-heading text-lg font-semibold">{prompt.title}</h2><span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">{prompt.festival.name}</span></div>
                <p className="mt-1 text-xs text-muted">Submitted by {prompt.author?.name ?? prompt.author?.email ?? "Unknown contributor"} · {new Date(prompt.createdAt).toLocaleDateString()}</p>
                <p className="mt-4 max-h-32 overflow-auto rounded-lg bg-stone-50 p-3 font-mono text-xs leading-5 text-stone-700">{prompt.promptText}</p>
                <p className="mt-2 text-xs text-muted"><span className="font-semibold text-stone-700">Negative:</span> {prompt.negativePrompt}</p>
                <div className="mt-4"><ModerationActions promptId={prompt.id} /></div>
              </div>
            </article>
          )) : (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center"><span className="text-4xl">✅</span><h2 className="mt-3 font-heading text-xl font-semibold">You’re all caught up</h2><p className="mt-2 text-sm text-muted">No prompts are waiting for review.</p></div>
          )}
        </div>
      )}
    </section>
  );
}
