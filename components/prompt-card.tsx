import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { DemoPrompt } from "@/lib/catalog";
import { titleCase } from "@/lib/utils";
import { FavoriteButton } from "@/components/favorite-button";
import { CopyButton } from "@/components/copy-button";
import { PromptImage } from "@/components/prompt-image";
import { Badge } from "@/components/ui/badge";

/**
 * Uniform 4:5 image-hero card. The visual is the dominant element, with a
 * clean title → badges → actions hierarchy below. The aspect ratio is fixed so
 * grids stay perfectly aligned at every breakpoint.
 */
export function PromptCard({
  prompt,
  showFestival = true,
  initialFavorite = false,
}: {
  prompt: DemoPrompt;
  showFestival?: boolean;
  initialFavorite?: boolean;
}) {
  return (
    <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] border-t-[3px] border-t-[var(--accent)] bg-surface shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-card-hover">
      <Link href={`/prompt/${prompt.slug}`} className="block" aria-label={`View ${prompt.title}`}>
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone-100">
          <PromptImage
            src={prompt.exampleImageUrl}
            alt={`Preview concept for ${prompt.title} for ${titleCase(prompt.subjectType)}`}
            fill
            sizes="(max-width: 640px) 48vw, (max-width: 1024px) 33vw, 260px"
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/5 opacity-60 transition group-hover:opacity-90" />
          <span className="absolute bottom-3 left-3 translate-y-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-stone-800 opacity-0 shadow transition group-hover:translate-y-0 group-hover:opacity-100">
            View prompt <ArrowUpRight size={13} className="ml-1 inline" />
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <Link
          href={`/prompt/${prompt.slug}`}
          className="line-clamp-2 min-h-11 font-heading text-[15px] font-semibold leading-5 text-foreground hover:text-[var(--primary)]"
        >
          {prompt.title}
        </Link>

        <div className="mt-2 flex min-h-6 flex-wrap items-center gap-1.5">
          {showFestival && (
            <Link href={`/festival/${prompt.festival.slug}`} className="rounded-full bg-[var(--surface-accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--primary)] hover:underline">
              {prompt.festival.name}
            </Link>
          )}
          <Badge variant="neutral">{titleCase(prompt.subjectType)}</Badge>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
          <CopyButton promptId={prompt.id} promptText={prompt.promptText} />
          <FavoriteButton promptId={prompt.id} initial={initialFavorite} className="h-9 w-9 border-0 bg-transparent hover:bg-[var(--surface-accent)]" />
        </div>
      </div>
    </article>
  );
}
