import Link from "next/link";
import { festivals } from "@/lib/catalog";
import { NewsletterForm } from "@/components/newsletter-form";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto max-w-page px-4 py-12 md:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <Link href="/" className="font-heading text-xl font-bold">
              Prompt<span className="text-[var(--primary)]">Hussle</span> 🪔
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-6 text-muted">
              India-first festival AI prompts. Keep your face, celebrate your culture, and make something worth sharing.
            </p>
            <div className="mt-6">
              <h2 className="text-sm font-semibold">New festivals & prompts</h2>
              <p className="mt-1 max-w-sm text-xs text-muted">
                Occasional updates, never spam.
              </p>
              <div className="mt-3">
                <NewsletterForm />
              </div>
            </div>
          </div>
          <div>
            <h2 className="text-sm font-semibold">Festivals</h2>
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
              {festivals.slice(0, 8).map((festival) => (
                <Link key={festival.slug} href={`/festival/${festival.slug}`} className="text-sm text-muted hover:text-[var(--primary)]">
                  {festival.name}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-sm font-semibold">Explore</h2>
            <div className="mt-3 grid gap-2">
              <Link href="/explore" className="text-sm text-muted hover:text-[var(--primary)]">All prompts</Link>
              <Link href="/login" className="text-sm text-muted hover:text-[var(--primary)]">Sign in</Link>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} PromptHussle. Made for festive moments.</span>
          <span>All prompts are free to use. AI image generation happens in your chosen third-party tool.</span>
        </div>
      </div>
    </footer>
  );
}
