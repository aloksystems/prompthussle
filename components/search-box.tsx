"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";

type Params = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

/**
 * Debounced search input. Typing updates the URL query (keeping any active
 * filters/sort) after a short pause, producing live results without a submit.
 */
export function SearchBox({ basePath, params }: { basePath: string; params: Params }) {
  const router = useRouter();
  const [query, setQuery] = useState(() => first(params.q));

  useEffect(() => {
    const t = window.setTimeout(() => {
      const p = new URLSearchParams();
      (Object.entries(params) as [string, string | string[] | undefined][]).forEach(([key, value]) => {
        if (key === "q" || key === "page") return;
        if (Array.isArray(value)) value.forEach((item) => item && p.append(key, item));
        else if (value) p.set(key, value);
      });
      const trimmed = query.trim();
      if (trimmed) p.set("q", trimmed);
      router.replace(`${basePath}?${p.toString()}`);
    }, 400);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  return (
    <div className="relative flex-1">
      <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search festival, style, or outfit"
        aria-label="Search prompts"
        className="h-11 w-full rounded-full border border-border bg-surface pl-10 pr-4 text-sm outline-none transition focus:border-[var(--primary)]"
      />
    </div>
  );
}
