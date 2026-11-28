"use client";

import { useEffect, useState, type FormEvent } from "react";
import { MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type CommentItem = {
  id: string;
  body: string;
  createdAt: string;
  author: { name: string | null; email: string } | null;
};

export function PromptComments({ slug }: { slug: string }) {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/prompts/${slug}/comments`)
      .then((response) => response.json())
      .then((result: { comments?: CommentItem[] }) => {
        if (active) setComments(result.comments ?? []);
      })
      .catch(() => {
        if (active) setComments([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [slug]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = body.trim();
    if (!text) return;
    setPending(true);
    try {
      const response = await fetch(`/api/prompts/${slug}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: text }),
      });
      const result = await response.json() as { comment?: CommentItem; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not post your comment.");
      if (result.comment) setComments((current) => [result.comment!, ...current]);
      setBody("");
      toast.success("Comment posted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not post your comment.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-border bg-white p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <MessageCircle size={18} className="text-primary" />
        <h2 className="font-heading text-lg font-semibold">Leave a Comment</h2>
      </div>

      <form onSubmit={submit} className="mt-4 grid gap-3">
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          maxLength={500}
          rows={3}
          placeholder="Share your thoughts or ask a question…"
          className="w-full rounded-xl border border-border bg-background px-3.5 py-3 text-sm outline-none focus:border-primary"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted">{body.length}/500</span>
          <Button type="submit" disabled={pending || !body.trim()} className="h-10">
            {pending ? "Posting…" : "Post comment"} <Send size={15} />
          </Button>
        </div>
      </form>

      <div className="mt-5 border-t border-border pt-4">
        {loading ? (
          <p className="text-sm text-muted">Loading comments…</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-muted">No comments yet. Be the first to comment.</p>
        ) : (
          <ul className="grid gap-4">
            {comments.map((comment) => (
              <li key={comment.id} className="rounded-xl bg-stone-50 p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold">{comment.author?.name ?? "Guest"}</span>
                  <span className="text-xs text-muted">{new Date(comment.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-stone-700">{comment.body}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
