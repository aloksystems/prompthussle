"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LoaderCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authenticatedFetch } from "@/lib/auth-client";

type AdminComment = {
  id: string;
  body: string;
  createdAt: string;
  author: { name: string | null; email: string } | null;
  prompt: { id: string; title: string; slug: string };
};

export function AdminCommentsContent() {
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await authenticatedFetch("/api/admin/comments");
        const result = await response.json() as { comments?: AdminComment[]; error?: string };
        if (!response.ok) throw new Error(result.error ?? "Could not load comments.");
        if (active) setComments(result.comments ?? []);
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load comments.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  async function removeComment(id: string) {
    if (!window.confirm("Delete this comment?")) return;
    setBusyId(id);
    try {
      const response = await authenticatedFetch(`/api/admin/comments/${id}`, { method: "DELETE" });
      if (!response.ok) {
        const result = await response.json().catch(() => ({})) as { error?: string };
        throw new Error(result.error ?? "Could not delete comment.");
      }
      setComments((current) => current.filter((c) => c.id !== id));
      toast.success("Comment deleted.");
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Could not delete comment.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section>
      <h1 className="font-heading text-2xl font-bold">Comments</h1>
      <p className="mt-1 text-sm text-muted">Review and remove comments left on prompts.</p>

      {loading ? (
        <p className="mt-6 text-sm text-muted">Loading comments…</p>
      ) : error ? (
        <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</p>
      ) : comments.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
          <span className="text-4xl">💬</span>
          <h2 className="mt-3 font-heading text-xl font-semibold">No comments yet</h2>
          <p className="mt-2 text-sm text-muted">Comments left by visitors will appear here.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-3">
          {comments.map((comment) => (
            <article key={comment.id} className="rounded-2xl border border-border bg-white p-4 sm:p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{comment.author?.name ?? "Guest"}</span>
                    <span className="text-xs text-muted">{new Date(comment.createdAt).toLocaleString()}</span>
                  </div>
                  <Link href={`/prompt/${comment.prompt.slug}`} className="mt-0.5 inline-block text-xs font-medium text-primary hover:underline">On: {comment.prompt.title}</Link>
                  <p className="mt-2 text-sm leading-6 text-stone-700">{comment.body}</p>
                </div>
                <Button size="sm" variant="ghost" onClick={() => removeComment(comment.id)} disabled={busyId === comment.id} aria-label="Delete comment">
                  {busyId === comment.id ? <LoaderCircle size={15} className="animate-spin" /> : <Trash2 size={15} />}
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
