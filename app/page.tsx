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
        <div className="relative mx-auto max-w-page overflow-hidden rounded-[24px] bg-[#431a1c] px-6 py-14 text-white sm:px-10 lg:px-16 lg:py-[76px]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_0%,rgba(217,142,43,.78),transparent_35%),radial-gradient(ellipse_at_100%_90%,rgba(178,58,46,.88),transparent_48%),linear-gradient(120deg,#2c1214_0%,#7a2620_45%,#c27526_115%)]" />
          <div className="absolute -right-10 top-4 hidden h-72 w-72 rounded-full border border-white/15 lg:block" />
          <div className="absolute -right-2 top-12 hidden h-56 w-56 rounded-full border border-white/15 lg:block" />
          <div className="relative max-w-[690px]">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur">
              <Sparkles size={14} className="text-amber-300" /> Your festive photo era starts here
            </span>
            <h1 className="mt-5 max-w-[650px] text-balance font-heading text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[54px]">
              Festival AI Photos,<br className="hidden sm:block" /> Ready in One Tap
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-white/85 sm:text-lg">
              Find a look you love. Keep your face. Make a festive portrait that feels like you.
            </p>
            <form action="/search" className="mt-8 flex max-w-[590px] items-center gap-2 rounded-xl bg-white p-2 shadow-modal">
              <span className="pl-2 text-stone-400"><WandSparkles size={19} /></span>
              <input name="q" type="search" placeholder="Try “Diwali portrait” or “Holi couple”" className="h-11 min-w-0 flex-1 bg-transparent px-1 text-sm text-stone-800 outline-none placeholder:text-stone-400 sm:text-base" />
              <Button type="submit" className="h-11 shrink-0 px-4 sm:px-6">Find prompts <ArrowRight size={16} /></Button>
            </form>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
              <span className="mr-1 text-white/70">Trending:</span>
              {["Diwali diya", "Holi colours", "Garba night", "Eid portrait"].map((item) => (
                <Link key={item} href={`/search?q=${encodeURIComponent(item)}`} className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 transition hover:bg-white/20">{item}</Link>
              ))}
            </div>
          </div>
          <div className="absolute bottom-8 right-12 hidden w-[220px] rotate-3 rounded-2xl border border-white/25 bg-white/15 p-3 shadow-modal backdrop-blur-md xl:block">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
              <Image src={festivals[0].heroImageUrl} alt="Diwali lights and festive glow" fill sizes="220px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <p className="text-sm font-semibold">Your face. Your festival.</p>
                <p className="text-xs text-white/80">One prompt away ✨</p>
              </div>
            </div>
            <span className="absolute -left-7 -top-5 flex h-12 w-12 items-center justify-center rounded-full bg-white text-2xl shadow-card">🪔</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-page px-4 py-8 md:px-6 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">Made to share</p><h2 className="mt-1 font-heading text-2xl font-semibold sm:text-[30px]">Trending this week</h2></div>
          <Link href="/explore?sort=trending" className="hidden items-center gap-1 text-sm font-semibold text-primary hover:underline sm:flex">Explore all <ChevronRight size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {trending.map((prompt) => <PromptCard key={prompt.id} prompt={prompt} />)}
        </div>
        <Link href="/explore?sort=trending" className="mt-4 flex items-center justify-center gap-1 text-sm font-semibold text-primary sm:hidden">See all trending <ChevronRight size={16} /></Link>
      </section>

      <section className="mx-auto max-w-page px-4 py-10 md:px-6 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-[var(--accent)]">Celebrate every moment</p><h2 className="mt-1 font-heading text-2xl font-semibold sm:text-[30px]">Festival collections</h2></div>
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
          <div className="text-center"><p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">No design skills needed</p><h2 className="mt-2 font-heading text-2xl font-semibold sm:text-[30px]">Your next profile photo in 3 steps</h2></div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { n: "01", icon: "📸", title: "Choose your photo", text: "Pick a clear selfie to use in the AI tool of your choice." },
              { n: "02", icon: "✨", title: "Copy a face-lock prompt", text: "Choose a festival look and copy its ready-to-use prompt in one tap." },
              { n: "03", icon: "🎨", title: "Create & share", text: "Paste it into ChatGPT, Gemini or your favourite image tool and celebrate." },
            ].map((step) => <div key={step.n} className="rounded-2xl border border-border bg-background p-6">
              <div className="flex items-center justify-between"><span className="text-3xl">{step.icon}</span><span className="font-mono text-xs font-medium text-primary">{step.n}</span></div>
              <h3 className="mt-4 font-heading text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{step.text}</p>
            </div>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-page px-4 py-12 md:px-6 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">Fresh inspiration</p><h2 className="mt-1 font-heading text-2xl font-semibold sm:text-[30px]">New arrivals</h2></div>
          <Link href="/explore?sort=newest" className="flex items-center gap-1 text-sm font-semibold text-primary">Browse library <ChevronRight size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">{arrivals.map((prompt) => <PromptCard key={prompt.id} prompt={prompt} />)}</div>
      </section>

      <section className="px-4 pb-14 md:px-6 lg:px-8">
        <div className="relative mx-auto flex max-w-page flex-col items-start justify-between gap-5 overflow-hidden rounded-2xl bg-[#25123d] px-6 py-8 text-white sm:flex-row sm:items-center sm:px-10 sm:py-9">
          <div className="absolute -right-12 -top-24 h-64 w-64 rounded-full bg-violet-500/30 blur-3xl" />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-violet-200"><Sparkles size={13} /> 100% FREE</span>
            <h2 className="mt-3 font-heading text-2xl font-semibold">Every prompt is free. No lock-ins.</h2>
            <p className="mt-1.5 text-sm text-white/70">Browse the whole library and copy any prompt with a single tap.</p>
          </div>
          <Button asChild className="relative shrink-0"><Link href="/explore">Browse all prompts <ArrowRight size={16} /></Link></Button>
        </div>
      </section>
    </>
  );
}
