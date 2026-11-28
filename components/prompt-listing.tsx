import Link from "next/link";
import { Search } from "lucide-react";
import { PromptCard } from "@/components/prompt-card";
import { listPromptData } from "@/lib/data";

export async function PromptListing({ query, sort = "newest", title = "Explore prompts" }: { query?: string; sort?: string; title?: string }) {
  const prompts = await listPromptData({ query, sort, take: 48 });
  return (
    <section className="mx-auto max-w-page px-4 py-9 md:px-6 lg:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">Find your festival look</p>
        <h1 className="mt-1 font-heading text-3xl font-bold">{title}</h1>
        {query && <p className="mt-2 text-sm text-muted">Results for “{query}”</p>}
      </div>
      <form action="/search" className="mb-6 flex max-w-2xl items-center gap-2 rounded-xl border border-border bg-white p-2">
        <Search size={18} className="ml-2 shrink-0 text-muted" />
        <input name="q" defaultValue={query} type="search" placeholder="Search festival, style, or outfit" className="h-10 min-w-0 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-stone-400" />
        <select name="sort" defaultValue={sort} aria-label="Sort prompts" className="h-10 rounded-lg border border-border bg-background px-2 text-xs">
          <option value="trending">Trending</option><option value="newest">Newest</option>
        </select>
        <button className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-rose-700">Search</button>
      </form>
      {prompts.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {prompts.map((prompt) => <PromptCard key={prompt.id} prompt={prompt} />)}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
          <span className="text-4xl">🔎</span>
          <h2 className="mt-3 font-heading text-xl font-semibold">No prompts found</h2>
          <p className="mt-2 text-sm text-muted">Try another search or explore all festive looks.</p>
          <Link href="/explore" className="mt-5 inline-block font-semibold text-primary">Explore all prompts →</Link>
        </div>
      )}
    </section>
  );
}
