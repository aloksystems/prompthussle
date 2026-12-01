import Link from "next/link";
import { Check } from "lucide-react";
import { PromptCard } from "@/components/prompt-card";
import { SearchBox } from "@/components/search-box";
import { EmptyState } from "@/components/empty-state";
import { listPromptData, countPromptData } from "@/lib/data";
import { cn } from "@/lib/utils";

type Params = Record<string, string | string[] | undefined>;

const PAGE_SIZE = 24;

const SUBJECTS = ["BOYS", "GIRLS", "COUPLE", "FAMILY", "KIDS", "GENERAL"];
const STYLES = ["CINEMATIC", "TRADITIONAL", "EDITORIAL", "FUNNY", "RETRO", "MINIMAL"];
const TOOLS = ["ChatGPT", "Gemini", "Midjourney", "Leonardo AI", "DeviantArt"];

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function buildHref(current: Params, patch: Record<string, string | undefined>) {
  const p = new URLSearchParams();
  (Object.entries(current) as [string, string | string[] | undefined][]).forEach(([key, value]) => {
    if (key === "page") return;
    if (Array.isArray(value)) value.forEach((item) => item && p.append(key, item));
    else if (value) p.set(key, value);
  });
  Object.entries(patch).forEach(([key, value]) => {
    if (value) p.set(key, value);
    else p.delete(key);
  });
  const qs = p.toString();
  return qs ? `?${qs}` : "";
}

function FilterGroup({
  label,
  options,
  current,
  baseHref,
  params,
}: {
  label: string;
  options: string[];
  current: string;
  baseHref: string;
  params: Params;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-muted">{label}</span>
      {options.map((option) => {
        const active = current === option;
        return (
          <Link
            key={option}
            href={baseHref + buildHref(params, { [label.toLowerCase()]: active ? undefined : option })}
            aria-pressed={active}
            className={cn(
              "inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-semibold transition",
              active
                ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                : "border-border bg-surface text-stone-600 hover:border-[var(--primary)] hover:text-[var(--primary)]",
            )}
          >
            {active && <Check size={13} />}
            {option.toLowerCase()}
          </Link>
        );
      })}
    </div>
  );
}

export async function PromptListing({
  searchParams,
  title = "Explore prompts",
  basePath = "/explore",
}: {
  searchParams: Params;
  title?: string;
  basePath?: string;
}) {
  const q = first(searchParams.q);
  const sort = first(searchParams.sort) || "newest";
  const subject = first(searchParams.subject);
  const style = first(searchParams.style);
  const tool = first(searchParams.tool);
  const page = Math.max(1, Number.parseInt(first(searchParams.page) || "1", 10) || 1);

  const hasAnyFilter = Boolean(q || subject || style || tool);

  const [prompts, total] = await Promise.all([
    listPromptData({ query: q, sort, subject, style, tool, page, take: PAGE_SIZE }),
    countPromptData({ query: q, sort, subject, style, tool }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasMore = page < totalPages;

  return (
    <section className="mx-auto max-w-page px-4 py-9 md:px-6 lg:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[.16em] text-[var(--primary)]">Find your festival look</p>
        <h1 className="mt-1 font-heading text-3xl font-bold">{title}</h1>
        <p className="mt-2 text-sm text-muted">
          {total} {total === 1 ? "prompt" : "prompts"}
          {q && <> for “{q}”</>}
        </p>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBox basePath={basePath} params={searchParams} />
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">Sort</span>
          {["newest", "trending"].map((s) => {
            const active = sort === s;
            return (
              <Link
                key={s}
                href={basePath + buildHref(searchParams, { sort: active ? undefined : s })}
                aria-pressed={active}
                className={cn(
                  "inline-flex h-8 items-center rounded-full border px-3 text-xs font-semibold transition",
                  active
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-border bg-surface text-stone-600 hover:border-[var(--primary)] hover:text-[var(--primary)]",
                )}
              >
                {s === "newest" ? "Newest" : "Trending"}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="mb-8 space-y-3 rounded-2xl border border-border bg-surface p-4">
        <FilterGroup label="subject" options={SUBJECTS} current={subject} baseHref={basePath} params={searchParams} />
        <FilterGroup label="style" options={STYLES} current={style} baseHref={basePath} params={searchParams} />
        <FilterGroup label="tool" options={TOOLS} current={tool} baseHref={basePath} params={searchParams} />
        {hasAnyFilter && (
          <Link href={basePath} className="inline-flex text-xs font-semibold text-[var(--primary)] hover:underline">
            Reset filters
          </Link>
        )}
      </div>

      {prompts.length ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {prompts.map((prompt) => (
              <PromptCard key={prompt.id} prompt={prompt} />
            ))}
          </div>

          {hasMore && (
            <div className="mt-10 flex flex-col items-center gap-2">
              <Link
                href={basePath + buildHref(searchParams, { page: String(page + 1) })}
                className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--primary)] px-6 text-sm font-semibold text-white transition hover:bg-[var(--primary-hover)]"
              >
                Load more prompts
              </Link>
              <p className="text-xs text-muted">
                Showing {Math.min(page * PAGE_SIZE, total)} of {total}
              </p>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          emoji="🔎"
          title="No prompts found"
          description="Try adjusting your filters or explore all festive looks."
          actionHref={basePath}
          actionLabel="Explore all prompts"
        />
      )}
    </section>
  );
}
