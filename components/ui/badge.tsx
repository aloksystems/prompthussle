import { cn } from "@/lib/utils";

type BadgeVariant = "neutral" | "brand" | "accent" | "premium" | "success" | "danger";

const variants: Record<BadgeVariant, string> = {
  neutral: "bg-stone-100 text-stone-600",
  brand: "bg-[var(--surface-accent)] text-[var(--primary)]",
  accent: "bg-[var(--surface-accent)] text-[#9a6416]",
  premium: "bg-violet-50 text-violet-700",
  success: "bg-emerald-50 text-emerald-700",
  danger: "bg-rose-50 text-rose-700",
};

export function Badge({
  variant = "neutral",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
