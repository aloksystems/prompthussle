"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PromptCard } from "@/components/prompt-card";
import { authenticatedFetch, getAuthClient } from "@/lib/auth-client";
import { DemoPrompt, festivals } from "@/lib/catalog";

type ApiPrompt = Omit<DemoPrompt, "festival" | "tags" | "createdAt" | "negativePrompt"> & {
  negativePrompt: string | null;
  createdAt: string;
  festival: { name: string; slug: string; description: string; heroImageUrl: string; sortOrder: number };
  tags: { tag: string }[];
};

function mapPrompt(prompt: ApiPrompt): DemoPrompt {
  const knownFestival = festivals.find((festival) => festival.slug === prompt.festival.slug);
  return {
    ...prompt,
    negativePrompt: prompt.negativePrompt ?? "",
    tags: prompt.tags.map(({ tag }) => tag),
    createdAt: prompt.createdAt,
    festival: knownFestival ?? {
      ...prompt.festival,
      emoji: "✨",
      gradient: "linear-gradient(135deg,#B23A2E 0%,#D98E2B 100%)",
    },
  };
}

export function MyPromptsContent() {
  const [prompts, setPrompts] = useState<DemoPrompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data: session, error: sessionError } = await getAuthClient().getSession();
        if (sessionError) throw sessionError;
        if (!session?.user) {
          window.location.assign("/login?next=%2Fmy-prompts");
          return;
        }
        const response = await authenticatedFetch("/api/favourites");
        if (response.status === 401) {
          window.location.assign("/login?next=%2Fmy-prompts");
          return;
        }
        const result = await response.json() as { favourites?: { prompt: ApiPrompt }[]; error?: string };
        if (!response.ok) throw new Error(result.error ?? "Could not load your saved prompts.");
        if (active) setPrompts((result.favourites ?? []).map(({ prompt }) => mapPrompt(prompt)));
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load your saved prompts.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  return (
    <section className="mx-auto max-w-page px-4 py-9 md:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">Your collection</p>
      <h1 className="mt-1 font-heading text-3xl font-bold">My Prompts</h1>
      <p className="mt-2 text-sm text-muted">The festival looks you’ve saved for later.</p>
      {loading ? <p className="mt-6 text-sm text-muted">Loading your saved prompts…</p> : error ? <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</p> : prompts.length ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">{prompts.map((prompt) => <PromptCard key={prompt.id} prompt={prompt} initialFavorite />)}</div>
      ) : (
        <div className="mt-7 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
          <span className="text-4xl">♡</span><h2 className="mt-3 font-heading text-xl font-semibold">No saved prompts yet</h2>
          <p className="mt-2 text-sm text-muted">Tap the heart on a look to keep it close.</p>
          <Link href="/explore" className="mt-5 inline-flex h-10 items-center rounded-[10px] bg-primary px-4 text-sm font-semibold text-white">Explore festivals</Link>
        </div>
      )}
    </section>
  );
}
