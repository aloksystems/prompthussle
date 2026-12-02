import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronRight, Sparkles, WandSparkles } from "lucide-react";
import { PromptCard } from "@/components/prompt-card";
import { Button } from "@/components/ui/button";
import { festivals } from "@/lib/catalog";
import { listPromptData, listTrendingPromptData } from "@/lib/data";

export const revalidate = 60;

export default async function Home() {
  const [trending, arrivals] = await Promise.all([
    listTrendingPromptData(4),
    listPromptData({ sort: "newest", take: 4 }),
  ]);

  return (
    <>
      <section className="px-4 pb-10 pt-6 md:px-6 lg:px-8 lg:pt-8">
        <div className="relative mx-auto max-w-page overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-surface px-6 py-14 sm:px-10 lg:px-16 lg:py-20">
          {/* Notebook dot texture + faint accent wash */}
          <div className="dots absolute inset-0 opacity-40" aria-hidden="true" />
          <div className="absolute inset-0 bg-[radial-gradient(700px_420px_at_88%_-10%,rgba(94,104,64,.08),transparent_60%)]" aria-hidden="true" />
          <div className="relative max-w-[690px]">
            <span className="eyebrow">Festival photo era</span>
            <h1 className="mt-4 max-w-[650px] text-balance font-heading text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[54px]">
              Festival AI photos,<br className="hidden sm:block" /> ready <span className="serif-italic">in one tap</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-[var(--text-muted)] sm:text-lg">
              Find a look you love. Keep your face. Make a festive portrait that feels like you.
            </p>
            <form action="/search" className="mt-8 flex max-w-[590px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-white p-2 shadow-card">
              <span className="pl-2 text-stone-400"><WandSparkles size={19} /></span>
              <input name="q" type="search" placeholder="Try “Diwali portrait” or “Holi couple”" className="h-11 min-w-0 flex-1 bg-transparent px-1 text-sm text-stone-800 outline-none placeholder:text-stone-400 sm:text-base" />
              <Button type="submit" className="h-11 shrink-0 px-4 sm:px-6">Find prompts <ArrowRight size={16} /></Button>
            </form>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
              <span className="mr-1 text-[var(--text-muted)]">Trending:</span>
              {["Diwali diya", "Holi colours", "Garba night", "Eid portrait"].map((item) => (
                <Link key={item} href={`/search?q=${encodeURIComponent(item)}`} className="rounded-full border border-[var(--border)] bg-white px-3 py-1.5 transition hover:border-[var(--primary)] hover:text-[var(--primary)]">{item}</Link>
              ))}
            </div>
          </div>
          <div className="absolute bottom-8 right-12 hidden w-[220px] rotate-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-white p-3 shadow-card xl:block">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-sm)]">
              <Image src={festivals[0].heroImageUrl} alt="Diwali lights and festive glow" fill sizes="220px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <p className="text-sm font-semibold text-white">Your face. Your festival.</p>
                <p className="text-xs text-white/80">One prompt away ✨</p>
              </div>
            </div>
            <span className="absolute -left-6 -top-4 flex h-11 w-11 items-center justify-center bg-[var(--ink)] text-lg text-white shadow-hard">🪔</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-page px-4 py-8 md:px-6 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div><p className="eyebrow">Made to share</p><h2 className="mt-2 font-heading text-2xl font-semibold sm:text-[30px]">Trending this week</h2></div>
          <Link href="/explore?sort=trending" className="hidden items-center gap-1 text-sm font-semibold text-primary hover:underline sm:flex">Explore all <ChevronRight size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {trending.map((prompt) => <PromptCard key={prompt.id} prompt={prompt} />)}
        </div>
        <Link href="/explore?sort=trending" className="mt-4 flex items-center justify-center gap-1 text-sm font-semibold text-primary sm:hidden">See all trending <ChevronRight size={16} /></Link>
      </section>

      <section className="mx-auto max-w-page px-4 py-10 md:px-6 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div><p className="eyebrow">Celebrate every moment</p><h2 className="mt-2 font-heading text-2xl font-semibold sm:text-[30px]">Festival collections</h2></div>
          <Link href="/explore" className="hidden items-center gap-1 text-sm font-semibold text-primary sm:flex">All festivals <ChevronRight size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[...festivals.slice(0, 4), festivals[5], festivals[6]].map((festival) => (
            <Link key={festival.slug} href={`/festival/${festival.slug}`} className="group relative min-h-[165px] overflow-hidden rounded-xl bg-stone-800 shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover">
              <Image src={festival.heroImageUrl} alt={`${festival.name} festival collection`} fill sizes="(max-width: 640px) 48vw, 190px" className="object-cover transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0" style={{ backgroundImage: `linear-gradient(0deg,rgba(0,0,0,.8),rgba(0,0,0,.02)),${festival.gradient}`, opacity: 0.85 }} />
              <div className="absolute inset-x-3 bottom-3 text-white">
                <span className="text-2xl">{festival.emoji}</span>
                <p className="mt-1 font-heading text-sm font-semibold">{festival.name}</p>
                <p className="mt-0.5 text-[11px] text-white/80">5 festive prompts</p>
              </div>
              <ArrowUpRight size={16} className="absolute right-3 top-3 text-white opacity-0 transition group-hover:opacity-100" />
            </Link>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {festivals.slice(6).map((festival) => <Link key={festival.slug} href={`/festival/${festival.slug}`} className="rounded-full border border-border bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:border-primary hover:text-primary">{festival.emoji} {festival.name}</Link>)}
          <Link href="/explore" className="rounded-full border border-dashed border-stone-300 px-3 py-2 text-xs font-medium text-muted hover:border-primary hover:text-primary">View all festivals <ArrowRight size={13} className="ml-1 inline" /></Link>
        </div>
      </section>

      <section className="bg-white py-12">
        <div className="mx-auto max-w-page px-4 md:px-6 lg:px-8">
          <div className="text-center"><p className="eyebrow justify-center">No design skills needed</p><h2 className="mt-2 font-heading text-2xl font-semibold sm:text-[30px]">Your next profile photo <span className="serif-italic">in 3 steps</span></h2></div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { n: "01", icon: "📸", title: "Choose your photo", text: "Pick a clear selfie to use in the AI tool of your choice." },
              { n: "02", icon: "✨", title: "Copy a face-lock prompt", text: "Choose a festival look and copy its ready-to-use prompt in one tap." },
              { n: "03", icon: "🎨", title: "Create & share", text: "Paste it into ChatGPT, Gemini or your favourite image tool and celebrate." },
            ].map((step) => <div key={step.n} className="rounded-[var(--radius-md)] border border-[var(--border)] border-t-[3px] border-t-[var(--accent)] bg-surface p-6 shadow-card">
              <div className="flex items-center justify-between"><span className="text-3xl">{step.icon}</span><span className="font-mono text-xs font-semibold text-[var(--primary)]">{step.n}</span></div>
              <h3 className="mt-4 font-heading text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">{step.text}</p>
            </div>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-page px-4 py-12 md:px-6 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div><p className="eyebrow">Fresh inspiration</p><h2 className="mt-2 font-heading text-2xl font-semibold sm:text-[30px]">New arrivals</h2></div>
          <Link href="/explore?sort=newest" className="flex items-center gap-1 text-sm font-semibold text-primary">Browse library <ChevronRight size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">{arrivals.map((prompt) => <PromptCard key={prompt.id} prompt={prompt} />)}</div>
      </section>

      <section className="px-4 pb-14 md:px-6 lg:px-8">
        <div className="relative flex flex-col items-start justify-between gap-5 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-surface px-6 py-8 sm:flex-row sm:items-center sm:px-10 sm:py-9">
          <div className="dots absolute inset-0 opacity-30" aria-hidden="true" />
          <div className="relative">
            <span className="eyebrow"><Sparkles size={13} /> 100% free</span>
            <h2 className="mt-3 font-heading text-2xl font-semibold">Every prompt is free. <span className="serif-italic">No lock-ins.</span></h2>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">Browse the whole library and copy any prompt with a single tap.</p>
          </div>
          <Button asChild className="relative shrink-0"><Link href="/explore">Browse all prompts <ArrowRight size={16} /></Link></Button>
        </div>
      </section>
    </>
  );
}
