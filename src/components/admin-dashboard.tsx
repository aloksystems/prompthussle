"use client";

import Image from "next/image";
import Link from "next/link";
import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDownToLine, ArrowUpRight, BarChart3, Check, ChevronDown, CirclePlus, Copy, FileJson2, ImagePlus, LogOut, Pencil, Search, Trash2, Upload, X } from "lucide-react";

type Option = { id: string; name: string };
type PromptRow = {
  id: string;
  title: string;
  description: string;
  prompt_text: string;
  image_url: string;
  image_path: string | null;
  status: "draft" | "published";
  views: number;
  copies: number;
  created_at: string;
  festival: Option;
  tool: Option;
};
type PromptForm = { id?: string; title: string; description: string; prompt_text: string; image_url: string; image_path: string | null; festival_id: string; tool_id: string; status: "draft" | "published" };
type Analytics = { totalPrompts: number; weeklyViews: number; mostCopied: { id: string; title: string; copies: number }[] };

const blankForm: PromptForm = { title: "", description: "", prompt_text: "", image_url: "", image_path: null, festival_id: "", tool_id: "", status: "draft" };

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const body = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(body.error || `Request failed (${response.status}).`);
  return body;
}

function parseCsv(text: string): Record<string, string>[] {
  const matrix: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted && character === '"' && text[index + 1] === '"') { cell += '"'; index += 1; }
    else if (character === '"') quoted = !quoted;
    else if (character === "," && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell.trim());
      if (row.some(Boolean)) matrix.push(row);
      row = [];
      cell = "";
    } else cell += character;
  }
  row.push(cell.trim());
  if (row.some(Boolean)) matrix.push(row);
  if (matrix.length < 2) throw new Error("CSV needs a header row and at least one prompt row.");
  const headers = matrix[0].map((header) => header.trim().toLowerCase().replace(/\s+/g, "_"));
  return matrix.slice(1).map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""])));
}

export function AdminDashboard({ name }: { name: string }) {
  const [prompts, setPrompts] = useState<PromptRow[]>([]);
  const [festivals, setFestivals] = useState<Option[]>([]);
  const [tools, setTools] = useState<Option[]>([]);
  const [analytics, setAnalytics] = useState<Analytics>({ totalPrompts: 0, weeklyViews: 0, mostCopied: [] });
  const [form, setForm] = useState<PromptForm>(blankForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [categoryKind, setCategoryKind] = useState<"festival" | "tool">("festival");
  const [categoryName, setCategoryName] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const loadData = useCallback(async () => {
    setError("");
    try {
      const [promptData, optionData, analyticsData] = await Promise.all([
        requestJson<{ prompts: PromptRow[] }>("/api/admin/prompts"),
        requestJson<{ festivals: Option[]; tools: Option[] }>("/api/admin/options"),
        requestJson<Analytics>("/api/admin/analytics"),
      ]);
      setPrompts(promptData.prompts);
      setFestivals(optionData.festivals);
      setTools(optionData.tools);
      setAnalytics(analyticsData);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load studio data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);
  useEffect(() => {
    if (!imageFile) { setImagePreview(""); return; }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const filteredPrompts = useMemo(() => prompts.filter((prompt) =>
    `${prompt.title} ${prompt.festival?.name ?? ""} ${prompt.tool?.name ?? ""}`.toLowerCase().includes(query.toLowerCase())
  ), [prompts, query]);

  const chooseImage = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;
    setError("");
    if (file.size > 8 * 1024 * 1024) { setError("Images must be 8 MB or smaller."); return; }
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) { setError("Choose a JPEG, PNG, WebP, or AVIF image."); return; }
    setImageFile(file);
  }, []);

  const editPrompt = useCallback((prompt: PromptRow) => {
    setForm({ id: prompt.id, title: prompt.title, description: prompt.description, prompt_text: prompt.prompt_text, image_url: prompt.image_url, image_path: prompt.image_path, festival_id: prompt.festival.id, tool_id: prompt.tool.id, status: prompt.status });
    setImageFile(null);
    document.getElementById("prompt-editor")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const savePrompt = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      let imageUrl = form.image_url;
      let imagePath = form.image_path;
      if (imageFile) {
        const upload = new FormData();
        upload.set("file", imageFile);
        const uploaded = await requestJson<{ url: string; path: string }>("/api/admin/upload", { method: "POST", body: upload });
        imageUrl = uploaded.url;
        imagePath = uploaded.path;
      }
      const payload = { ...form, image_url: imageUrl, image_path: imagePath };
      await requestJson(`/api/admin/prompts`, { method: form.id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      setForm(blankForm);
      setImageFile(null);
      setNotice(form.id ? "Prompt updated." : "Prompt added to your library.");
      await loadData();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save this prompt.");
    } finally {
      setSaving(false);
    }
  }, [form, imageFile, loadData]);

  const deletePrompt = useCallback(async (id: string, title: string) => {
    if (!window.confirm(`Delete “${title}”? This cannot be undone.`)) return;
    setError("");
    try {
      await requestJson("/api/admin/prompts", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      setNotice("Prompt deleted.");
      await loadData();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete the prompt.");
    }
  }, [loadData]);

  const importFile = useCallback(async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBulkLoading(true);
    setError("");
    setNotice("");
    try {
      const text = await file.text();
      const parsed = file.name.toLowerCase().endsWith(".json") ? JSON.parse(text) as unknown : parseCsv(text);
      const rows = Array.isArray(parsed) ? parsed : (parsed as { prompts?: unknown[] }).prompts;
      if (!Array.isArray(rows)) throw new Error("JSON must contain an array or a prompts array.");
      const result = await requestJson<{ imported: number }>("/api/admin/bulk", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rows }) });
      setNotice(`${result.imported} prompts imported as drafts.`);
      await loadData();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not read the selected file.");
    } finally {
      setBulkLoading(false);
      event.target.value = "";
    }
  }, [loadData]);

  const addCategory = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    try {
      await requestJson("/api/admin/options", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: categoryKind, name: categoryName }) });
      setCategoryName("");
      setNotice(`${categoryKind === "festival" ? "Festival" : "AI tool"} added.`);
      await loadData();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not add that option.");
    }
  }, [categoryKind, categoryName, loadData]);

  const signOut = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/login", { method: "DELETE" });
      if (!response.ok) throw new Error("Could not sign out.");
      window.location.assign("/");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign out.");
    }
  }, []);

  return <main className="admin-page">
    <div className="admin-heading">
      <div><p className="eyebrow"><span className="eyebrow-line" /> PROMPTHUSSLE STUDIO</p><h1>Your ideas, <em>in good hands.</em></h1><p className="admin-welcome">Welcome back, {name}. Here’s how your library is doing.</p></div>
      <button className="admin-signout" onClick={signOut} type="button"><LogOut size={14} /> Sign out</button>
    </div>
    {error && <div className="admin-alert error" role="alert">{error}<button aria-label="Dismiss error" onClick={() => setError("")} type="button"><X size={15} /></button></div>}
    {notice && <div className="admin-alert success" role="status"><Check size={15} />{notice}<button aria-label="Dismiss message" onClick={() => setNotice("")} type="button"><X size={15} /></button></div>}
    <section aria-label="Library analytics" className="analytics-grid">
      <div className="analytics-card"><div className="analytics-icon"><FileJson2 size={17} /></div><span className="analytics-label">TOTAL PROMPTS</span><strong>{loading ? "—" : analytics.totalPrompts}</strong><span className="analytics-foot">Across all statuses</span></div>
      <div className="analytics-card"><div className="analytics-icon"><BarChart3 size={17} /></div><span className="analytics-label">WEEKLY VIEWS</span><strong>{loading ? "—" : analytics.weeklyViews.toLocaleString()}</strong><span className="analytics-foot">Last 7 days</span></div>
      <div className="analytics-card most-copied"><div className="analytics-icon"><Copy size={17} /></div><span className="analytics-label">MOST COPIED</span>{analytics.mostCopied[0] ? <><strong className="popular-title">{analytics.mostCopied[0].title}</strong><span className="analytics-foot">{analytics.mostCopied[0].copies.toLocaleString()} copies</span></> : <><strong className="popular-title">Nothing yet</strong><span className="analytics-foot">Copy counts appear here</span></>}</div>
    </section>
    <section className="admin-panel" id="prompt-editor">
      <div className="admin-panel-heading"><div><p className="eyebrow"><span className="eyebrow-line" /> CONTENT</p><h2>{form.id ? "Edit a prompt" : "Add a new prompt"}</h2></div>{form.id && <button className="cancel-edit" onClick={() => { setForm(blankForm); setImageFile(null); }} type="button"><X size={14} /> Cancel edit</button>}</div>
      <form className="prompt-form" onSubmit={savePrompt}>
        <div className="form-two-col">
          <label>Title<input maxLength={160} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Royal Diwali Portrait" required value={form.title} /></label>
          <label>Description<textarea onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="A short, helpful description for visitors and search." rows={2} value={form.description} /></label>
        </div>
        <label>Prompt text<textarea className="prompt-input" onChange={(event) => setForm({ ...form, prompt_text: event.target.value })} placeholder="Write the complete prompt visitors can copy…" required rows={5} value={form.prompt_text} /></label>
        <div className="form-two-col">
          <label>Festival category<select onChange={(event) => setForm({ ...form, festival_id: event.target.value })} required value={form.festival_id}><option value="">Choose festival</option>{festivals.map((festival) => <option key={festival.id} value={festival.id}>{festival.name}</option>)}</select></label>
          <label>AI tool<select onChange={(event) => setForm({ ...form, tool_id: event.target.value })} required value={form.tool_id}><option value="">Choose tool</option>{tools.map((tool) => <option key={tool.id} value={tool.id}>{tool.name}</option>)}</select></label>
        </div>
        <div className="form-two-col form-image-status">
          <label className="upload-field">Image <span className="upload-drop"><ImagePlus size={19} /><span>{imageFile?.name || "Choose an image to upload"}</span><small>JPG, PNG, WebP or AVIF · max 8 MB</small><input accept="image/jpeg,image/png,image/webp,image/avif" onChange={chooseImage} type="file" /></span></label>
          {(imagePreview || form.image_url) && <div className="image-preview"><Image alt="Prompt preview" fill sizes="100px" src={imagePreview || form.image_url} unoptimized={Boolean(imagePreview)} /><span>Image preview</span></div>}
          <label className="status-field">Status<select onChange={(event) => setForm({ ...form, status: event.target.value as "draft" | "published" })} value={form.status}><option value="draft">Draft — only visible to admins</option><option value="published">Published — visible to everyone</option></select></label>
        </div>
        {!imageFile && form.image_url && <p className="existing-image-note">Current image is set. Choose a new image above to replace it.</p>}
        <div className="form-actions"><button className="button-primary" disabled={saving} type="submit">{saving ? "Saving…" : form.id ? "Save changes" : "Save prompt"} <ArrowUpRight size={14} /></button></div>
      </form>
    </section>

    <section className="admin-panel">
      <div className="admin-panel-heading"><div><p className="eyebrow"><span className="eyebrow-line" /> YOUR LIBRARY</p><h2>Manage prompts <span className="panel-count">{prompts.length}</span></h2></div><label className="admin-search"><Search size={15} /><input aria-label="Search admin prompts" onChange={(event) => setQuery(event.target.value)} placeholder="Search your library" value={query} /></label></div>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Prompt</th><th>Festival</th><th>Tool</th><th>Views</th><th>Copies</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
        {loading ? <tr><td className="table-empty" colSpan={7}>Loading your library…</td></tr> : filteredPrompts.length === 0 ? <tr><td className="table-empty" colSpan={7}>{prompts.length ? "No prompts match this search." : "Your library is ready for its first prompt."}</td></tr> : filteredPrompts.map((prompt) => <tr key={prompt.id}>
          <td><div className="table-prompt"><Image alt="" className="table-thumb" height={42} src={prompt.image_url} width={34} /><span><strong>{prompt.title}</strong><small>{prompt.description || "No description"}</small></span></div></td>
          <td>{prompt.festival?.name || "—"}</td><td>{prompt.tool?.name || "—"}</td><td>{prompt.views.toLocaleString()}</td><td>{prompt.copies.toLocaleString()}</td><td><span className={`status-pill ${prompt.status}`}>{prompt.status}</span></td>
          <td><div className="row-actions"><Link aria-label={`Quick view ${prompt.title}`} href={`/prompts/${prompt.id}`} target="_blank"><ArrowUpRight size={14} /></Link><button aria-label={`Edit ${prompt.title}`} onClick={() => editPrompt(prompt)} type="button"><Pencil size={14} /></button><button aria-label={`Delete ${prompt.title}`} onClick={() => void deletePrompt(prompt.id, prompt.title)} type="button"><Trash2 size={14} /></button></div></td>
        </tr>)}
      </tbody></table></div>
    </section>

    <section className="admin-secondary-grid">
      <div className="admin-panel bulk-panel"><div className="admin-panel-heading"><div><p className="eyebrow"><span className="eyebrow-line" /> SAVE SOME TIME</p><h2>Bulk upload</h2></div><Upload className="secondary-heading-icon" size={18} /></div><p className="admin-panel-copy">Import a CSV or JSON file with image URLs, titles, prompts, festivals and tools. New imports are saved as drafts so you can review before publishing.</p><label className={`bulk-upload-button ${bulkLoading ? "disabled" : ""}`}><ArrowDownToLine size={15} />{bulkLoading ? "Importing…" : "Choose CSV or JSON"}<input accept=".csv,.json,text/csv,application/json" disabled={bulkLoading} onChange={importFile} type="file" /></label><a className="template-link" download="prompthussle-template.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent("title,description,prompt_text,image_url,festival,tool\\n")}`}>Download CSV template <ArrowUpRight size={12} /></a></div>
      <div className="admin-panel settings-panel"><button aria-expanded={settingsOpen} className="settings-toggle" onClick={() => setSettingsOpen(!settingsOpen)} type="button"><span><p className="eyebrow"><span className="eyebrow-line" /> LIBRARY SETTINGS</p><h2>Festivals & AI tools</h2></span><ChevronDown className={settingsOpen ? "rotate-chevron" : ""} size={17} /></button>{settingsOpen && <><p className="admin-panel-copy">Add the categories and tools your prompts need. Existing prompts are never changed.</p><form className="settings-form" onSubmit={addCategory}><select aria-label="Category type" onChange={(event) => setCategoryKind(event.target.value as "festival" | "tool")} value={categoryKind}><option value="festival">Festival</option><option value="tool">AI tool</option></select><input aria-label="New category name" onChange={(event) => setCategoryName(event.target.value)} placeholder={categoryKind === "festival" ? "e.g. Onam" : "e.g. Adobe Firefly"} required value={categoryName} /><button aria-label="Add category" className="button-primary" type="submit"><CirclePlus size={15} /></button></form><div className="option-chips">{festivals.map((festival) => <span key={festival.id}>{festival.name}</span>)}{tools.map((tool) => <span key={tool.id}>{tool.name}</span>)}</div></>}</div>
    </section>
    <div className="admin-footer"><span>Studio admin · Signed in as {name}</span><span>Changes are committed to your GitHub repository.</span></div>
  </main>;
}
