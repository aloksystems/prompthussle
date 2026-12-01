import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronDown, Clock3, ExternalLink } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { FavoriteButton } from "@/components/favorite-button";
import { PromptCard } from "@/components/prompt-card";
import { PromptImage } from "@/components/prompt-image";
import { PromptAccessPanel } from "@/components/prompt-access-panel";
import { PromptComments } from "@/components/prompt-comments";
import { getPromptData, listPromptData } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { titleCase } from "@/lib/utils";

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const prompt = await getPromptData(params.slug);
  return prompt
    ? {
        title: prompt.title,
        description: `${prompt.title} — copy a face-preserving ${prompt.festival.name} AI image prompt.`,
        alternates: { canonical: `/prompt/${params.slug}` },
        openGraph: { images: [prompt.exampleImageUrl] },
      }
    : { title: "Prompt not found" };
}

export default async function PromptPage({ params }: Props) {
  const prompt = await getPromptData(params.slug);
  if (!prompt || prompt.status !== "APPROVED") notFound();

  if (process.env.DATABASE_URL) {
    await prisma.prompt.update({ where: { slug: prompt.slug }, data: { viewCount: { increment: 1 } } });
  }
  const related = (await listPromptData({ festivalSlug: prompt.festival.slug, take: 4 })).filter((item) => item.slug !== prompt.slug).slice(0, 3);
  const providers = [
    { name: "ChatGPT", href: "https://chatgpt.com/" },
    { name: "Gemini", href: "https://gemini.google.com/" },
    { name: "Midjourney", href: "https://www.midjourney.com/" },
    { name: "Leonardo AI", href: "https://leonardo.ai/" },
  ];
  const howTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `Create ${prompt.title}`,
    step: [
      { "@type": "HowToStep", name: "Choose your photo", text: "Use a clear photo in the image tool of your choice." },
      { "@type": "HowToStep", name: "Copy the prompt", text: "Copy this face-preserving festival prompt." },
      { "@type": "HowToStep", name: "Generate your image", text: "Paste the prompt into an image-capable AI tool and generate." },
    ],
    image: { "@type": "ImageObject", url: prompt.exampleImageUrl },
  };

  return (
    <>
      <div className="mx-auto max-w-page px-4 pt-5 md:px-6 lg:px-8">
        <Link href={`/festival/${prompt.festival.slug}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"><ArrowLeft size={16} /> Back to {prompt.festival.name}</Link>
      </div>
      <div className="mx-auto grid max-w-page gap-7 px-4 pb-14 pt-5 md:px-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(350px,.8fr)] lg:gap-10 lg:px-8">
        <div>
          <div className="grid gap-5 lg:grid-cols-2">
            <figure className="overflow-hidden rounded-2xl border border-border bg-white p-2 shadow-card">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-stone-100">
              <PromptImage src={prompt.exampleImageUrl} alt={`Example output: ${prompt.title} for ${titleCase(prompt.subjectType)}`} fill priority sizes="(max-width: 1024px) 100vw, 680px" className="object-cover" />
              <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-stone-700 backdrop-blur"><span className="mr-1.5">✨</span>Example concept</div>
            </div>
            <figcaption className="px-3 py-3 text-xs text-muted">Preview concept. The final result depends on your photo and the AI tool you use.</figcaption>
          </figure>

            <PromptAccessPanel promptId={prompt.id} promptText={prompt.promptText} />
          </div>

          <details className="mt-4 rounded-2xl border border-border bg-white p-4 sm:p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between font-heading text-base font-semibold">Negative prompt <ChevronDown size={18} className="text-muted" /></summary>
            <p className="mt-3 rounded-lg bg-stone-100 p-3 font-mono text-xs leading-6 text-stone-700">{prompt.negativePrompt}</p>
          </details>

          <div className="mt-5 rounded-2xl border border-border bg-white p-4 sm:p-5">
            <h2 className="font-heading text-base font-semibold">Works best with</h2>
            <div className="mt-3 flex flex-wrap gap-2">{prompt.worksBestWith.map((tool) => <span key={tool} className="rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700">{tool}</span>)}</div>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5"><span className="font-semibold text-stone-800">Aspect ratio</span> {prompt.aspectRatio}</span>
              <span className="inline-flex items-center gap-1.5"><span className="font-semibold text-stone-800">Style</span> {titleCase(prompt.style)}</span>
              <span className="inline-flex items-center gap-1.5"><Clock3 size={13} /> {prompt.copyCount.toLocaleString()} copies</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">{prompt.tags.map((tag) => <span key={tag} className="rounded-full bg-[var(--surface-accent)] px-3 py-1 text-xs text-primary">#{tag}</span>)}</div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-2xl border border-border bg-white p-5 shadow-card sm:p-6">
            <Link href={`/festival/${prompt.festival.slug}`} className="inline-flex rounded-full px-3 py-1.5 text-xs font-semibold text-white" style={{ backgroundImage: prompt.festival.gradient }}>{prompt.festival.emoji} {prompt.festival.name}</Link>
            <h1 className="mt-4 font-heading text-[27px] font-bold leading-tight tracking-tight">{prompt.title}</h1>
            <div className="mt-3 flex flex-wrap gap-2"><span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700">{titleCase(prompt.subjectType)}</span><span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700">{titleCase(prompt.style)}</span></div>
            <p className="mt-4 text-sm leading-6 text-muted">A festival-ready, face-preserving portrait prompt designed to keep your natural features recognizable.</p>
            <div className="mt-6 flex gap-2">
              <div className="flex-1"><CopyButton promptId={prompt.id} promptText={prompt.promptText} large /></div>
              <FavoriteButton promptId={prompt.id} />
            </div>
            <div className="mt-5">
              <p className="text-sm font-semibold">Create with</p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {providers.map((provider) => (
                  <a key={provider.name} href={provider.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-stone-700 transition hover:border-primary hover:text-primary">
                    {provider.name} <ExternalLink size={13} />
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-4 rounded-2xl border border-border bg-white p-5">
            <h2 className="font-heading text-base font-semibold">How to use these prompts</h2>
            <ol className="mt-3 space-y-3 text-sm leading-6 text-stone-700">
              <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">1</span><span><span className="font-semibold">Copy the prompt</span> — tap “Copy Prompt” above.</span></li>
              <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">2</span><span><span className="font-semibold">Open an AI image tool</span> — ChatGPT, Gemini, Midjourney, Leonardo and more.</span></li>
              <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">3</span><span><span className="font-semibold">Add your photo & generate</span> — paste the prompt and create your festive portrait.</span></li>
            </ol>
          </div>
          <div className="mt-4 rounded-2xl border border-border bg-white p-5">
            <h2 className="font-heading text-base font-semibold">About the Author</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              {prompt.author
                ? `${prompt.author.name ?? "A community member"} crafted this prompt to make your festival portraits feel personal and celebratory.`
                : "This prompt was curated by the PromptHussle team for your festive moments."}
            </p>
          </div>
        </aside>
      </div>
      <section className="mx-auto max-w-page px-4 pb-4 md:px-6 lg:px-8"><PromptComments slug={prompt.slug} /></section>
      {related.length > 0 && <section className="mx-auto max-w-page px-4 pb-14 md:px-6 lg:px-8"><h2 className="mb-5 font-heading text-2xl font-semibold">Related prompts</h2><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">{related.map((item) => <PromptCard key={item.id} prompt={item} />)}</div></section>}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white/95 p-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-page items-center gap-3">
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{prompt.title}</p><p className="text-xs text-muted">{prompt.copyCount.toLocaleString()} people copied this</p></div>
          <div className="w-40"><CopyButton promptId={prompt.id} promptText={prompt.promptText} /></div>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howTo).replace(/</g, "\\u003c") }} />
    </>
  );
}
