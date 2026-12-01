"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, LayoutDashboard, MessagesSquare, Sparkles } from "lucide-react";
import { getAuthClient } from "@/lib/auth-client";
import { toast } from "sonner";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getAuthClient().getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        if (active && !data?.user) {
          window.location.assign("/login?next=%2Fadmin");
          return;
        }
        if (active) setLoading(false);
      })
      .catch(() => {
        if (active) {
          toast.error("Could not verify your session.");
          setLoading(false);
        }
      });
    return () => { active = false; };
  }, []);

  if (loading) {
    return <div className="p-12 text-center text-sm text-muted">Checking admin access…</div>;
  }

  const links = [
    { href: "/admin", label: "Overview", icon: <LayoutDashboard size={16} />, exact: true },
    { href: "/admin/prompts", label: "Prompts", icon: <Sparkles size={16} />, exact: false },
    { href: "/admin/comments", label: "Comments", icon: <MessagesSquare size={16} />, exact: false },
  ];

  return (
    <div className="mx-auto max-w-page px-4 py-8 md:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">Admin</p>
          <h1 className="mt-1 font-heading text-2xl font-bold">Control center</h1>
        </div>
        <Link href="/" className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium text-stone-600 transition hover:text-primary">
          <ArrowLeft size={15} /> View site
        </Link>
      </div>
      <nav className="mt-5 flex flex-wrap gap-2 border-b border-border pb-4" aria-label="Admin navigation">
        {links.map((link) => {
          const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
          return (
            <Link key={link.href} href={link.href} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${active ? "bg-primary text-white" : "bg-white text-stone-600 hover:text-primary"}`}>
              {link.icon} {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-6">{children}</div>
    </div>
  );
}
