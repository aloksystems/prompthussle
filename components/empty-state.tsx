import Link from "next/link";

export function EmptyState({
  emoji = "✨",
  title,
  description,
  actionHref,
  actionLabel,
}: {
  emoji?: string;
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-surface px-6 py-16 text-center">
      <span className="text-4xl" aria-hidden="true">
        {emoji}
      </span>
      <h2 className="mt-3 font-heading text-xl font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">{description}</p>
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="mt-5 inline-block font-semibold text-[var(--primary)] hover:underline"
        >
          {actionLabel} →
        </Link>
      )}
    </div>
  );
}
