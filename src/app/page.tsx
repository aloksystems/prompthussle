import { Suspense } from "react";
import { ArrowDown, ArrowRight, Link2, Sparkles } from "lucide-react";
import { PromptLibrary } from "@/components/prompt-library";
import { SiteHeader } from "@/components/site-header";
import { getPublicFilters, getPublicPrompts } from "@/lib/prompts-data";
import Link from "next/link";

export const revalidate = 300;

export default async function Home() {
  const [prompts, filters] = await Promise.all([getPublicPrompts(), getPublicFilters()]);
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="hero-sparkle sparkle-one">✳</div>
          <div className="hero-sparkle sparkle-two">✳</div>
          <p className="eyebrow hero-eyebrow"><span className="eyebrow-line" /> A LITTLE MORE MAGIC, A LOT LESS PROMPTING</p>
          <h1>Festival AI photos,<br />ready <em>in one tap.</em></h1>
          <p className="hero-subtitle">A thoughtfully curated library of festival-ready AI prompts.<br className="desktop-break" /> Find your spark, copy a prompt, make something wonderful.</p>
          <form action="#library" className="hero-search" role="search">
            <label className="search-field">
              <Link2 aria-hidden size={18} />
              <input aria-label="Search the prompt library" name="q" placeholder="Try “Diwali portrait” or “Holi colours”" />
              <kbd>↵</kbd>
            </label>
            <button className="button-primary" type="submit">Explore prompts <ArrowRight size={16} /></button>
          </form>
          <div className="hero-footnote"><Sparkles size={14} /> 8 creative sparks to get you started <span>·</span> New ideas added every week</div>
          <a aria-label="Scroll to prompt library" className="scroll-cue" href="#library"><ArrowDown size={16} /></a>
        </section>

        <Suspense fallback={<div className="library-loading">Gathering a little inspiration…</div>}>
          <PromptLibrary festivals={filters.festivals} prompts={prompts} tools={filters.tools} />
        </Suspense>

        <section className="how-section" id="how-it-works">
          <div className="how-intro">
            <p className="eyebrow"><span className="eyebrow-line" /> YOUR CREATIVE SHORTCUT</p>
            <h2>From <em>“what if”</em><br />to “that’s the one.”</h2>
          </div>
          <div className="how-steps">
            <div className="how-step"><span className="step-number">01</span><h3>Find your feeling</h3><p>Browse by festival, tool or the idea you can’t quite put into words.</p></div>
            <div className="how-step"><span className="step-number">02</span><h3>Take the prompt</h3><p>Copy a starting point that’s already been thought through for you.</p></div>
            <div className="how-step"><span className="step-number">03</span><h3>Make it yours</h3><p>Open your favourite AI tool, add your own twist, and see what happens.</p></div>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <Link aria-label="PromptHussle home" className="brand footer-brand" href="/"><span className="brand-mark"><Sparkles size={15} /></span><span>prompt<span className="brand-heavy">hussle</span></span></Link>
        <p>A little spark for the things you make.</p>
        <span className="copyright">© 2026 PromptHussle</span>
      </footer>
    </>
  );
}
