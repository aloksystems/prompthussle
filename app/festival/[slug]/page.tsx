import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, SlidersHorizontal } from "lucide-react";
import { PromptCard } from "@/components/prompt-card";
import { festivals } from "@/lib/catalog";
import { listPromptData } from "@/lib/data";
import { titleCase } from "@/lib/utils";

export const revalidate = 60;

type Props = {
  params: { slug: string };
  searchParams: { subject?: string; style?: string; tool?: string; sort?: string; page?: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const festival = festivals.find((item) => item.slug === params.slug);
  if (!festival) return { title: "Festival not found" };
  return { title: `${festival.name} AI Prompts`, description: festival.description, openGraph: { images: [festival.heroImageUrl] } };
}

export default async function FestivalPage({ params, searchParams }: Props) {
  const festival = festivals.find((item) => item.slug === params.slug);
  if (!festival) notFound();

  const page = Math.max(1, Number(searchParams.page) || 1);
  const prompts = await listPromptData({
    festivalSlug: festival.slug,
    subject: searchParams.subject,
    style: searchParams.style,
    tool: searchParams.tool,
    sort: searchParams.sort,
    page,
    take: 24,
  });
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${festival.name} AI image prompts`,
    itemListElement: prompts.map((prompt, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/prompt/${prompt.slug}`,
      name: prompt.title,
    })),
  };

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <Image src={festival.heroImageUrl} alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 -z-0" style={{ backgroundImage: `linear-gradient(90deg,rgba(0,0,0,.78),rgba(0,0,0,.25)),${festival.gradient}`, opacity: 0.9 }} />
        <div className="relative mx-auto max-w-page px-4 py-14 text-white md:px-6 lg:px-8 lg:py-[72px]">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-white/75">Festival collection · {festival.sortOrder.toString().padStart(2, "0")}</p>
            <h1 className="mt-2 font-heading text-4xl font-bold sm:text-5xl">{festival.emoji} {festival.name} AI Prompts</h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-white/85">{festival.description}</p>
            <p className="mt-5 text-sm font-medium text-white/80">{prompts.length ? `${prompts.length} curated looks to copy` : "A new collection is on its way"}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-page px-4 py-7 md:px-6 lg:px-8">
        <form className="mb-6 flex flex-wrap items-end gap-2 rounded-xl border border-border bg-white p-3 sm:p-4">
          <span className="mr-1 flex items-center gap-2 self-center text-sm font-semibold"><SlidersHorizontal size={17} /> Filters</span>
          {[
            { name: "subject", label: "Subject", options: ["BOYS", "GIRLS", "COUPLE", "FAMILY", "KIDS"] },
            { name: "style", label: "Style", options: ["CINEMATIC", "TRADITIONAL", "EDITORIAL", "FUNNY", "RETRO", "MINIMAL"] },
            { name: "tool", label: "AI tool", options: ["ChatGPT", "Gemini", "Midjourney"] },
          ].map((filter) => (
            <label key={filter.name} className="grid gap-1 text-[11px] font-medium text-muted">
              {filter.label}
              <select name={filter.name} defaultValue={searchParams[filter.name as keyof Props["searchParams"]] ?? ""} className="h-9 min-w-[125px] rounded-lg border border-border bg-background px-2.5 text-xs text-foreground">
                <option value="">All</option>
                {filter.options.map((option) => <option key={option} value={option}>{titleCase(option)}</option>)}
              </select>
            </label>
          ))}
          <label className="grid gap-1 text-[11px] font-medium text-muted">Sort
            <select name="sort" defaultValue={searchParams.sort ?? "trending"} className="h-9 min-w-[125px] rounded-lg border border-border bg-background px-2.5 text-xs text-foreground">
              <option value="trending">Trending</option><option value="newest">Newest</option>
            </select>
          </label>
          <button type="submit" className="h-9 rounded-lg bg-stone-900 px-4 text-xs font-semibold text-white hover:bg-stone-700">Apply</button>
          <Link href={`/festival/${festival.slug}`} className="self-center px-2 text-xs font-medium text-muted hover:text-primary">Clear</Link>
        </form>

        {prompts.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {prompts.map((prompt) => <PromptCard key={prompt.id} prompt={prompt} showFestival={false} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <span className="text-4xl">{festival.emoji}</span>
            <h2 className="mt-3 font-heading text-xl font-semibold">No prompts match those filters</h2>
            <p className="mt-2 text-sm text-muted">Try another style or clear your filters to see the full collection.</p>
            <Link href={`/festival/${festival.slug}`} className="mt-5 inline-flex items-center gap-2 font-semibold text-primary">Clear filters <ArrowRight size={16} /></Link>
          </div>
        )}
        {prompts.length === 24 && <div className="mt-8 text-center"><Link href={`/festival/${festival.slug}?page=${page + 1}`} className="inline-flex h-11 items-center rounded-full border border-border bg-white px-6 text-sm font-semibold hover:border-primary hover:text-primary">Load more prompts <ArrowRight size={16} className="ml-2" /></Link></div>}
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList).replace(/</g, "\\u003c") }} />
    </>
  );
}
