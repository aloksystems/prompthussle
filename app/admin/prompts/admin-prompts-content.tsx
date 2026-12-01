"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Check, LoaderCircle, Pencil, Plus, Search, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authenticatedFetch } from "@/lib/auth-client";

type AdminPrompt = {
  id: string;
  title: string;
  slug: string;
  promptText: string;
  negativePrompt: string | null;
  exampleImageUrl: string;
  aspectRatio: string;
  subjectType: string;
  style: string;
  worksBestWith: string[];
  isPremium: boolean;
  isFeatured: boolean;
  status: string;
  copyCount: number;
  viewCount: number;
  createdAt: string;
  festival: { name: string; slug: string };
  author: { name: string | null; email: string } | null;
  tags: { tag: string }[];
};

type FestivalOption = { id: string; name: string };

const SUBJECTS = ["BOYS", "GIRLS", "COUPLE", "FAMILY", "KIDS", "GENERAL"];
const STYLES = ["CINEMATIC", "TRADITIONAL", "EDITORIAL", "FUNNY", "RETRO", "MINIMAL"];
const STATUSES = ["DRAFT", "PENDING", "APPROVED", "REJECTED"];
const TABS = [
  { key: "ALL", label: "All" },
  { key: "APPROVED", label: "Approved" },
  { key: "PENDING", label: "Pending" },
  { key: "REJECTED", label: "Rejected" },
];

const STATUS_STYLES: Record<string, string> = {
  APPROVED: "bg-emerald-50 text-emerald-700",
  PENDING: "bg-amber-50 text-amber-700",
  REJECTED: "bg-rose-50 text-rose-700",
  DRAFT: "bg-stone-100 text-stone-600",
};

function PromptEditor({ initial, festivals, onClose, onSaved }: {
  initial: AdminPrompt | null;
  festivals: FestivalOption[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState(() => ({
    title: initial?.title ?? "",
    slug: initial?.slug ?? "",
    festivalId: initial ? (festivals.find((f) => f.name === initial.festival.name)?.id ?? "") : (festivals[0]?.id ?? ""),
    subjectType: initial?.subjectType ?? "GENERAL",
    style: initial?.style ?? "CINEMATIC",
    aspectRatio: initial?.aspectRatio ?? "4:5",
    promptText: initial?.promptText ?? "",
    negativePrompt: initial?.negativePrompt ?? "",
    exampleImageUrl: initial?.exampleImageUrl ?? "",
    worksBestWith: initial?.worksBestWith.join(", ") ?? "",
    tags: initial?.tags.map((t) => t.tag).join(", ") ?? "",
    isFeatured: initial?.isFeatured ?? false,
    status: initial?.status ?? "APPROVED",
  }));
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const setField = (key: keyof typeof form) => (event: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: event.target.value }));

  async function uploadImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await authenticatedFetch("/api/admin/upload", { method: "POST", body });
      const result = await response.json().catch(() => ({})) as { url?: string; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Upload failed.");
      setForm((f) => ({ ...f, exampleImageUrl: result.url ?? "" }));
      toast.success("Image uploaded.");
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Upload failed.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = {
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      festivalId: form.festivalId,
      subjectType: form.subjectType,
      style: form.style,
      aspectRatio: form.aspectRatio,
      promptText: form.promptText.trim(),
      negativePrompt: form.negativePrompt.trim(),
      exampleImageUrl: form.exampleImageUrl.trim(),
      worksBestWith: form.worksBestWith.split(",").map((s) => s.trim()).filter(Boolean),
      isFeatured: form.isFeatured,
      status: form.status,
      tags: form.tags.split(",").map((s) => s.trim()).filter(Boolean),
    };
    setBusy(true);
    try {
      const url = initial ? `/api/admin/prompts/${initial.id}` : "/api/admin/prompts";
      const method = initial ? "PATCH" : "POST";
      const response = await authenticatedFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not save prompt.");
      toast.success(initial ? "Prompt updated." : "Prompt created.");
      onSaved();
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Could not save prompt.");
    } finally {
      setBusy(false);
    }
  }

  const label = "grid gap-1.5 text-sm font-medium";
  const input = "h-11 w-full rounded-lg border border-border bg-background px-3 font-normal outline-none focus:border-primary";
  const select = "h-11 w-full rounded-lg border border-border bg-background px-3 font-normal outline-none focus:border-primary";
  const textarea = "w-full rounded-lg border border-border bg-background px-3 py-2.5 font-normal outline-none focus:border-primary";

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm">
      <div className="mt-6 w-full max-w-3xl rounded-2xl border border-border bg-white p-5 shadow-modal sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold">{initial ? "Edit prompt" : "Create prompt"}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full text-stone-500 hover:bg-stone-100"><X size={18} /></button>
        </div>

        <form onSubmit={submit} className="mt-5 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Title <input className={input} value={form.title} onChange={setField("title")} required maxLength={120} /></label>
            <label className={label}>Slug (optional) <input className={input} value={form.slug} onChange={setField("slug")} placeholder="auto-generated from title" /></label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className={label}>Festival
              <select className={select} value={form.festivalId} onChange={setField("festivalId")} required>
                {festivals.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </label>
            <label className={label}>Subject
              <select className={select} value={form.subjectType} onChange={setField("subjectType")}>
                {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className={label}>Style
              <select className={select} value={form.style} onChange={setField("style")}>
                {STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className={label}>Aspect ratio <input className={input} value={form.aspectRatio} onChange={setField("aspectRatio")} placeholder="4:5" /></label>
            <label className={label}>Status
              <select className={select} value={form.status} onChange={setField("status")}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="flex items-end gap-2 pb-2 text-sm font-medium">
              <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))} className="h-4 w-4 accent-[var(--primary)]" />
              Featured on home
            </label>
          </div>

          <label className={label}>Prompt text <textarea className={textarea} rows={5} value={form.promptText} onChange={setField("promptText")} required /></label>
          <label className={label}>Negative prompt <textarea className={textarea} rows={3} value={form.negativePrompt} onChange={setField("negativePrompt")} /></label>
          <label className={label}>Example image URL
            <div className="flex gap-2">
              <input className={input} value={form.exampleImageUrl} onChange={setField("exampleImageUrl")} placeholder="/images/diwali/01.webp" />
              <label className="inline-flex h-11 shrink-0 cursor-pointer items-center rounded-lg border border-border bg-background px-3 text-sm font-medium text-stone-600 hover:border-primary">
                {uploading ? "Uploading…" : "Upload"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="sr-only"
                  disabled={uploading}
                  onChange={uploadImage}
                />
              </label>
            </div>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Works best with (comma separated) <input className={input} value={form.worksBestWith} onChange={setField("worksBestWith")} placeholder="ChatGPT, Gemini" /></label>
            <label className={label}>Tags (comma separated) <input className={input} value={form.tags} onChange={setField("tags")} placeholder="diya, saree" /></label>
          </div>

          <div className="mt-1 flex items-center justify-end gap-3">
            <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={busy}>{busy ? "Saving…" : initial ? "Save changes" : "Create prompt"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminPromptsContent() {
  const [prompts, setPrompts] = useState<AdminPrompt[]>([]);
  const [festivals, setFestivals] = useState<FestivalOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState("ALL");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<AdminPrompt | null>(null);

  const loadPrompts = useCallback(async (status: string) => {
    const response = await authenticatedFetch(`/api/admin/prompts?status=${status}`);
    const result = await response.json() as { prompts?: AdminPrompt[]; error?: string };
    if (!response.ok) throw new Error(result.error ?? "Could not load prompts.");
    setPrompts(result.prompts ?? []);
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [festResponse] = await Promise.all([authenticatedFetch("/api/festivals")]);
        const festResult = await festResponse.json() as { festivals?: { id: string; name: string }[]; error?: string };
        if (!festResponse.ok) throw new Error(festResult.error ?? "Could not load festivals.");
        if (active) setFestivals((festResult.festivals ?? []).map((f) => ({ id: f.id, name: f.name })));
        await loadPrompts(tab);
        if (active) setLoading(false);
      } catch (reason) {
        if (active) {
          const message = reason instanceof Error ? reason.message : "Could not load prompts.";
          setError(message);
          toast.error(message);
          setLoading(false);
        }
      }
    }
    void init();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function switchTab(next: string) {
    setTab(next);
    setLoading(true);
    try {
      await loadPrompts(next);
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Could not load prompts.");
    } finally {
      setLoading(false);
    }
  }

  async function act(action: "approve" | "reject" | "feature" | "delete", promptId: string) {
    if (action === "delete" && !window.confirm("Delete this prompt permanently?")) return;
    setBusyId(promptId);
    try {
      if (action === "delete") {
        const response = await authenticatedFetch(`/api/admin/prompts/${promptId}`, { method: "DELETE" });
        if (!response.ok) {
          const result = await response.json().catch(() => ({})) as { error?: string };
          throw new Error(result.error ?? "Could not delete prompt.");
        }
        toast.success("Prompt deleted.");
      } else {
        const response = await authenticatedFetch(`/api/admin/prompts/${promptId}/${action}`, {
          method: "POST",
          headers: action === "feature" ? { "Content-Type": "application/json" } : undefined,
          body: action === "feature" ? JSON.stringify({ featured: true }) : undefined,
        });
        const result = await response.json() as { error?: string };
        if (!response.ok) throw new Error(result.error ?? `Could not ${action} this prompt.`);
        toast.success(action === "approve" ? "Prompt approved and published." : action === "reject" ? "Prompt rejected." : "Prompt featured on the home page.");
      }
      await loadPrompts(tab);
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Action failed.");
    } finally {
      setBusyId(null);
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return prompts;
    return prompts.filter((p) =>
      [p.title, p.status, p.festival.name, p.slug, ...p.tags.map((t) => t.tag)].some((value) => value.toLowerCase().includes(q)),
    );
  }, [prompts, query]);

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold">Prompts</h1>
          <p className="mt-1 text-sm text-muted">Create, edit, review and feature every prompt on the site.</p>
        </div>
        <Button onClick={() => { setEditing(null); setEditorOpen(true); }}><Plus size={16} /> New prompt</Button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button key={t.key} type="button" onClick={() => switchTab(t.key)} className={`inline-flex h-9 items-center rounded-full px-4 text-sm font-semibold transition ${tab === t.key ? "bg-primary text-white" : "bg-white text-stone-600 hover:text-primary"}`}>{t.label}</button>
          ))}
        </div>
        <div className="relative ml-auto w-full max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, festival, tag…" className="h-10 w-full rounded-full border border-border bg-white pl-9 pr-4 text-sm outline-none focus:border-primary" />
        </div>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-muted">Loading prompts…</p>
      ) : error ? (
        <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</p>
      ) : (
        <div className="mt-6 grid gap-3">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
              <span className="text-4xl">✨</span>
              <h2 className="mt-3 font-heading text-xl font-semibold">No prompts here</h2>
              <p className="mt-2 text-sm text-muted">Create a new prompt to get started.</p>
            </div>
          ) : (
            filtered.map((prompt) => (
              <article key={prompt.id} className="grid gap-4 rounded-2xl border border-border bg-white p-4 sm:grid-cols-[120px_1fr_auto] sm:p-5">
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-stone-100">
                  <Image src={prompt.exampleImageUrl} alt="" fill sizes="120px" className="object-cover" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-base font-semibold">{prompt.title}</h2>
                    {prompt.isFeatured && <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700"><Star size={11} className="mr-0.5 inline" /> Featured</span>}
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[prompt.status] ?? "bg-stone-100 text-stone-600"}`}>{prompt.status}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted">/{prompt.festival.name} · {prompt.subjectType} · {prompt.style} · {prompt.copyCount} copies · {prompt.viewCount} views</p>
                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-stone-600">{prompt.promptText}</p>
                  <p className="mt-1 text-xs text-muted">by {prompt.author?.name ?? prompt.author?.email ?? "Admin"} · {new Date(prompt.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  {prompt.status !== "APPROVED" && (
                    <Button size="sm" onClick={() => act("approve", prompt.id)} disabled={busyId === prompt.id}><Check size={14} /> Approve</Button>
                  )}
                  {prompt.status !== "REJECTED" && (
                    <Button size="sm" variant="secondary" onClick={() => act("reject", prompt.id)} disabled={busyId === prompt.id}><X size={14} /> Reject</Button>
                  )}
                  {!prompt.isFeatured && (
                    <Button size="sm" variant="premium" onClick={() => act("feature", prompt.id)} disabled={busyId === prompt.id}><Star size={14} /> Feature</Button>
                  )}
                  <Button size="sm" variant="secondary" onClick={() => { setEditing(prompt); setEditorOpen(true); }} disabled={busyId === prompt.id}><Pencil size={14} /> Edit</Button>
                  <Button size="sm" variant="ghost" onClick={() => act("delete", prompt.id)} disabled={busyId === prompt.id} aria-label="Delete prompt"><Trash2 size={14} /></Button>
                  {busyId === prompt.id && <LoaderCircle size={15} className="animate-spin text-muted" />}
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {editorOpen && festivals.length > 0 && (
        <PromptEditor
          initial={editing}
          festivals={festivals}
          onClose={() => setEditorOpen(false)}
          onSaved={() => { setEditorOpen(false); void loadPrompts(tab); }}
        />
      )}
    </section>
  );
}
