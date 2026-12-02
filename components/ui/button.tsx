import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] text-sm font-semibold shadow-hard transition-[transform,box-shadow,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:-translate-x-px hover:-translate-y-px hover:shadow-hard-lg active:translate-y-0.5 active:shadow-none",
  {
    variants: {
      variant: {
        // Editorial: solid accent bg + hard offset shadow, lifted on hover.
        default: "bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)]",
        secondary: "border border-[var(--border-strong)] bg-surface text-foreground hover:bg-[#f0ebe1]",
        ghost: "shadow-none text-muted hover:bg-[#efeade] hover:text-foreground",
        premium: "bg-premium text-white hover:bg-[#3e3a2e]",
        success: "bg-[var(--success)] text-white hover:bg-[#335833]",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-3.5",
        lg: "h-12 px-7 text-base",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Component = asChild ? Slot : "button";
    return <Component ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />;
  },
);
Button.displayName = "Button";
