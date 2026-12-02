"use client";

import Link from "next/link";
import { Search, Heart, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { festivals } from "@/lib/catalog";
import { getAuthClient } from "@/lib/auth-client";
import { toast } from "sonner";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getAuthClient().getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        if (active) setUserEmail(data?.user?.email ?? null);
      })
      .catch((error: unknown) => {
        if (active) toast.error(error instanceof Error ? error.message : "Could not check your sign-in status.");
      });
    return () => { active = false; };
  }, []);

  async function handleSignOut() {
    try {
      const { error } = await getAuthClient().signOut();
      if (error) throw error;
      setUserEmail(null);
      window.location.assign("/");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign out.");
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-page items-center justify-between px-4 md:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5" aria-label="PromptHussle home">
          <span className="flex h-8 w-8 items-center justify-center bg-[var(--ink)] text-white shadow-hard transition group-hover:shadow-hard-lg">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2l9 6-9 6V2z"/></svg>
          </span>
          <span className="font-sans text-lg font-bold tracking-tight">PromptHussle</span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {festivals.slice(0, 4).map((festival) => (
            <Link key={festival.slug} href={`/festival/${festival.slug}`} className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)] transition hover:text-[var(--primary)]">
              {festival.name}
            </Link>
          ))}
          <details className="group relative">
            <summary className="cursor-pointer list-none text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)] hover:text-[var(--primary)]">More <span aria-hidden>⌄</span></summary>
            <div className="absolute right-0 top-8 grid w-64 grid-cols-2 gap-1 rounded-[var(--radius-md)] border border-[var(--border)] bg-white p-2 shadow-card-hover">
              {festivals.slice(4).map((festival) => (
                <Link key={festival.slug} href={`/festival/${festival.slug}`} className="rounded-[var(--radius-sm)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink)] hover:bg-[var(--surface-accent)] hover:text-[var(--primary)]">
                  {festival.emoji} {festival.name}
                </Link>
              ))}
            </div>
          </details>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/explore" aria-label="Explore prompts" className="flex h-10 w-10 items-center justify-center rounded-full text-stone-600 hover:bg-white hover:text-primary">
            <Search size={19} />
          </Link>
          <Link href="/my-prompts" aria-label="My saved prompts" className="hidden h-10 w-10 items-center justify-center rounded-full text-stone-600 hover:bg-white hover:text-primary sm:flex">
            <Heart size={19} />
          </Link>
          {userEmail ? (
            <button onClick={handleSignOut} className="hidden max-w-36 truncate rounded-full border border-border px-4 py-2 text-sm font-semibold hover:border-primary hover:text-primary sm:block">
              Sign out
            </button>
          ) : (
            <Link href="/login" className="hidden rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--primary-hover)] sm:block">Sign in</Link>
          )}
          <button className="flex h-10 w-10 items-center justify-center rounded-full lg:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="grid gap-1 border-t border-border bg-background px-5 py-3 lg:hidden">
          {festivals.map((festival) => (
            <Link onClick={() => setOpen(false)} key={festival.slug} href={`/festival/${festival.slug}`} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-white">
              {festival.emoji} {festival.name}
            </Link>
          ))}
          <Link onClick={() => setOpen(false)} href="/my-prompts" className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-white">♡ My Prompts</Link>
          <Link onClick={() => setOpen(false)} href="/explore" className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-white">All prompts</Link>
        </nav>
      )}
    </header>
  );
}
