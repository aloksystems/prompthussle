"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Check, ChevronDown, Copy, Search, SlidersHorizontal } from "lucide-react";
import { Prompt } from "@/lib/prompts";
import { trackPromptEvent } from "@/lib/track-prompt-event";

type Props = { prompts: Prompt[]; festivals: string[]; tools: string[] };
type SortMode = "newest" | "popular" | "copied";

const blurPlaceholder = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA2MCA4MCIgeG1sbnM9Imh0dHA6Ly93d3cub3JnLzIwMDAvc3ZnIj48ZmlsdGVyIGlkPSJiIj48ZmVHYXVzc2lhbkJsdXIgc3RkRGV2aWF0aW9uPSIxMiIvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPSI2MCIgaGVpZ2h0PSI4MCIgZmlsbD0iI2U3ZGRjYyIgZmlsdGVyPSJ1cmwoI2IpIi8+PC9zdmc+";

export function PromptLibrary({ prompts, festivals, tools }: Props) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const sortParam = searchParams.get("sort");
  const [sort, setSort] = useState<SortMode>(sortParam === "popular" || sortParam === "copied" ? sortParam : "newest");
  const festival = searchParams.get("festival") ?? "All festivals";
  const tool = searchParams.get("tool") ?? "All tools";

  const updateQuery = useCallback((key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value.startsWith("All ")) params.delete(key);
    else params.set(key, value);
    router.replace(`${pathname}?${params.toString()}#library`, { scroll: false });
  }, [pathname, router, searchParams]);

  const copyPrompt = useCallback(async (prompt: Prompt) => {
    setCopiedId(prompt.id);
    try {
      await navigator.clipboard.writeText(prompt.promptText);
      void trackPromptEvent(prompt.id, "copy");
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  }, []);
  const clearFilters = useCallback(() => {
    setQuery("");
    setSort("newest");
    router.replace(`${pathname}#library`, { scroll: false });
  }, [pathname, router]);

  const visiblePrompts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return prompts
      .filter((prompt) => festival === "All festivals" || prompt.festival === festival)
      .filter((prompt) => tool === "All tools" || prompt.tool === tool)
      .filter((prompt) => !normalized || `${prompt.title} ${prompt.description} ${prompt.festival} ${prompt.tool}`.toLowerCase().includes(normalized))
      .sort((a, b) => sort === "popular" ? b.views - a.views : sort === "copied" ? b.copies - a.copies : b.createdAt.localeCompare(a.createdAt));
  }, [festival, prompts, query, sort, tool]);

  return (
    <section className="library-section" id="library">
      <div className="library-heading">
        <div>
          <p className="eyebrow"><span className="eyebrow-line" /> THE PROMPT LIBRARY</p>
          <h2>Made for your <em>next big idea.</em></h2>
        </div>
        <p className="library-description">Good ideas deserve a better starting point.<br />Find a prompt, make it your own.</p>
      </div>

      <div className="library-tools">
        <label className="search-field library-search">
          <Search size={17} />
          <input aria-label="Search prompts" onChange={(event) => {
            setQuery(event.target.value);
            updateQuery("q", event.target.value);
          }} placeholder="Search prompts, festivals, styles..." value={query} />
          {query && <button aria-label="Clear search" onClick={() => { setQuery(""); updateQuery("q", ""); }} type="button">×</button>}
        </label>
        <div className="sort-select-wrap">
          <SlidersHorizontal aria-hidden size={15} />
          <select aria-label="Sort prompts" onChange={(event) => {
            const value = event.target.value as SortMode;
            setSort(value);
            updateQuery("sort", value === "newest" ? "" : value);
          }} value={sort}>
            <option value="newest">Sort: Newest</option>
            <option value="popular">Most popular</option>
            <option value="copied">Most copied</option>
          </select>
          <ChevronDown className="select-chevron" size={14} />
        </div>
      </div>

      <div className="library-layout">
        <aside aria-label="Filter prompts" className="filter-sidebar">
          <div className="filter-group">
            <h3>Festival</h3>
            {festivals.map((item) => <button aria-pressed={festival === item} className={`filter-option ${festival === item ? "selected" : ""}`} key={item} onClick={() => updateQuery("festival", item)} type="button">
              <span className="filter-dot" />{item}<span className="filter-count">{item === "All festivals" ? prompts.length : prompts.filter((prompt) => prompt.festival === item).length}</span>
            </button>)}
          </div>
          <div className="filter-group tool-filter">
            <h3>Made with</h3>
            {tools.map((item) => <button aria-pressed={tool === item} className={`filter-option ${tool === item ? "selected" : ""}`} key={item} onClick={() => updateQuery("tool", item)} type="button">
              <span className="filter-dot" />{item}<span className="filter-count">{item === "All tools" ? prompts.length : prompts.filter((prompt) => prompt.tool === item).length}</span>
            </button>)}
          </div>
          <div className="sidebar-note">
            <span className="sparkle-small">✳</span>
            <p>Every prompt is a starting point. Tweak it until it feels like <em>you.</em></p>
          </div>
        </aside>

        <div aria-live="polite" className="prompt-grid">
          {visiblePrompts.map((prompt, index) => <article className="prompt-card" key={prompt.id}>
            <div className="card-image-frame">
              <Link aria-label={`View ${prompt.title}`} className="card-image-link" href={`/prompts/${prompt.id}`}>
                <div className="card-image-wrap">
                  <Image alt={prompt.title} className="card-image" fill loading={index < 3 ? "eager" : "lazy"} placeholder="blur" blurDataURL={blurPlaceholder} sizes="(max-width: 700px) 48vw, (max-width: 1100px) 31vw, 270px" src={prompt.imageUrl} />
                  <div className="image-overlay">
                    <p>{prompt.promptText}</p>
                    <span className="overlay-hint"><ArrowUpRight size={14} /> Explore prompt</span>
                  </div>
                </div>
              </Link>
              <button aria-label={copiedId === prompt.id ? "Prompt copied" : `Copy ${prompt.title}`} className={`image-copy-button ${copiedId === prompt.id ? "is-copied" : ""}`} onClick={() => copyPrompt(prompt)} type="button">{copiedId === prompt.id ? <Check size={14} /> : <Copy size={14} />}<span>{copiedId === prompt.id ? "Copied" : "Copy prompt"}</span></button>
            </div>
            <div className="card-caption">
              <div className="card-title-row">
                <Link className="card-title" href={`/prompts/${prompt.id}`}>{prompt.title}</Link>
                <button aria-label={copiedId === prompt.id ? "Prompt copied" : `Copy ${prompt.title}`} className={`copy-button ${copiedId === prompt.id ? "is-copied" : ""}`} onClick={() => copyPrompt(prompt)} type="button">
                  {copiedId === prompt.id ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copiedId === prompt.id ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <div className="card-meta"><span className="festival-tag">{prompt.festival}</span><span>{prompt.tool}</span></div>
            </div>
          </article>)}
          {visiblePrompts.length === 0 && <div className="empty-results"><span>✳</span><h3>No prompts found just yet.</h3><p>Try a different festival, tool or search.</p><button className="text-button" onClick={clearFilters} type="button">Clear all filters <ArrowUpRight size={14} /></button></div>}
        </div>
      </div>
    </section>
  );
}
