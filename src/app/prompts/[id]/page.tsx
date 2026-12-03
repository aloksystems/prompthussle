import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CalendarDays, Eye, Sparkles, UserRound } from "lucide-react";
import { PromptDetailActions } from "@/components/prompt-detail-actions";
import { SiteHeader } from "@/components/site-header";
import { prompts } from "@/lib/prompts";
import { getPublicPrompt } from "@/lib/prompts-data";
import { notFound } from "next/navigation";
import { PromptViewTracker } from "@/components/prompt-view-tracker";

export function generateStaticParams() {
  return prompts.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const prompt = await getPublicPrompt(id);
  return prompt ? { title: `${prompt.title} | PromptHussle`, description: prompt.description } : {};
}

export default async function PromptDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const prompt = await getPublicPrompt(id);
  if (!prompt) notFound();

  return (
    <>
      <SiteHeader />
      <main className="detail-page">
        <PromptViewTracker promptId={prompt.id} />
        <Link className="back-link" href="/#library"><ArrowLeft size={15} /> Back to the library</Link>
        <div className="detail-layout">
          <div className="detail-visual">
            <Image alt={prompt.title} className="detail-image" fill priority sizes="(max-width: 800px) 100vw, 56vw" src={prompt.imageUrl} />
            <span className="detail-image-caption"><Sparkles size={13} /> A little festival inspiration</span>
          </div>
          <div className="detail-content">
            <div className="detail-tags"><span className="festival-tag">{prompt.festival}</span><span className="tool-tag">{prompt.tool}</span></div>
            <p className="eyebrow detail-eyebrow"><span className="eyebrow-line" /> THE PROMPT</p>
            <h1>{prompt.title}</h1>
            <p className="detail-description">{prompt.description}</p>
            <div className="prompt-text-block"><div className="prompt-block-header"><span>YOUR CREATIVE STARTING POINT</span><span className="prompt-language">PROMPT</span></div><p>{prompt.promptText}</p></div>
            <PromptDetailActions prompt={prompt} />
            <div className="detail-divider" />
            <p className="detail-label">THE DETAILS</p>
            <div className="detail-metadata">
              <span><UserRound size={15} /> By {prompt.author}</span>
              <span><CalendarDays size={15} /> {new Date(prompt.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
              <span><Eye size={15} /> {prompt.views.toLocaleString()} views</span>
            </div>
          </div>
        </div>
        <div className="detail-bottom-link"><span>Have an idea of your own?</span><Link href="/#library">Find another spark <ArrowUpRight size={14} /></Link></div>
      </main>
    </>
  );
}
