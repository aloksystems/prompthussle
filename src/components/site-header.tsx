import Link from "next/link";
import { Sparkles } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link aria-label="PromptHussle home" className="brand" href="/">
        <span className="brand-mark"><Sparkles size={17} strokeWidth={2.2} /></span>
        <span>prompt<span className="brand-heavy">hussle</span></span>
      </Link>
      <nav aria-label="Main navigation" className="header-nav">
        <Link href="/#library">Explore prompts</Link>
        <Link href="/#how-it-works">How it works</Link>
      </nav>
    </header>
  );
}
