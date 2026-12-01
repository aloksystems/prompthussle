import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { LoginOptions } from "@/app/login/login-options";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  const next = searchParams.next?.startsWith("/") && !searchParams.next.startsWith("//") ? searchParams.next : "/";

  return (
    <section className="mx-auto flex max-w-page justify-center px-4 py-12 md:px-6 lg:py-16">
      <div className="w-full max-w-[440px] rounded-2xl border border-border bg-white p-6 shadow-card sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--surface-accent)] text-primary"><Sparkles size={22} /></div>
        <h1 className="mt-4 text-center font-heading text-2xl font-bold">Welcome to PromptHussle</h1>
        <p className="mt-2 text-center text-sm leading-6 text-muted">Save your favourite prompts and pick up right where your next celebration starts.</p>
        <LoginOptions next={next} />
        <p className="mt-6 text-center text-xs leading-5 text-muted">Every prompt on PromptHussle is free to use.</p>
      </div>
    </section>
  );
}
