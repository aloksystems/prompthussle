"use client";

import Image from "next/image";
import Link from "next/link";
import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDownToLine, ArrowUpRight, Check, ChevronDown, CirclePlus, FileJson2, ImagePlus, LogOut, Pencil, Search, Trash2, Upload, X } from "lucide-react";

type Option = { id: string; name: string };
type PromptRow = {
  id: string;
  title: string;
  description: string;
  prompt_text: string;
  image_url: string;
  image_path: string | null;
  status: "draft" | "published";
  created_at: string;
  festival: Option;
};
type PromptForm = { id?: string; title: string; description: string; prompt_text: string; image_url: string; image_path: string | null; festival_id: string; status: "draft" | "published" };

const blankForm: PromptForm = { title: "", description: "", prompt_text: "", image_url: "", image_path: null, festival_id: "", status: "draft" };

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
  const [form, setForm] = useState<PromptForm>(blankForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PromptRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setError("");
    try {
      const [promptData, optionData] = await Promise.all([
        requestJson<{ prompts: PromptRow[] }>("/api/admin/prompts"),
        requestJson<{ festivals: Option[] }>("/api/admin/options"),
      ]);
      setPrompts(promptData.prompts);
      setFestivals(optionData.festivals);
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
    `${prompt.title} ${prompt.festival?.name ?? ""}`.toLowerCase().includes(query.toLowerCase())
  ), [prompts, query]);

  const draftCount = prompts.filter((prompt) => prompt.status === "draft").length;
  const publishedCount = prompts.length - draftCount;

  const chooseImage = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;
    setError("");
    if (file.size > 10 * 1024 * 1024) { setError("Images must be 10 MB or smaller."); return; }
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) { setError("Choose a JPEG, PNG, WebP, or AVIF image."); return; }
    setImageFile(file);
  }, []);

  const editPrompt = useCallback((prompt: PromptRow) => {
    setForm({ id: prompt.id, title: prompt.title, description: prompt.description, prompt_text: prompt.prompt_text, image_url: prompt.image_url, image_path: prompt.image_path, festival_id: prompt.festival.id, status: prompt.status });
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

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError("");
    try {
      await requestJson("/api/admin/prompts", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: deleteTarget.id }) });
      setNotice("Prompt deleted.");
      setDeleteTarget(null);
      await loadData();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete the prompt.");
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget, loadData]);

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
      setNotice(`${result.imported} prompts imported.`);
      await loadData();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not read the selected file.");
    } finally {
      setBulkLoading(false);
      event.target.value = "";
    }
  }, [loadData]);

  const addFestival = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    try {
      await requestJson("/api/admin/options", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "festival", name: categoryName }) });
      setCategoryName("");
      setNotice("Festival added.");
      await loadData();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not add that festival.");
    }
  }, [categoryName, loadData]);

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
    <section aria-label="Library stats" className="analytics-grid">
      <div className="analytics-card"><div className="analytics-icon"><FileJson2 size={17} /></div><span className="analytics-label">TOTAL PROMPTS</span><strong>{loading ? "—" : prompts.length}</strong><span className="analytics-foot">In your library</span></div>
      <div className="analytics-card"><div className="analytics-icon"><Check size={17} /></div><span className="analytics-label">PUBLISHED</span><strong>{loading ? "—" : publishedCount}</strong><span className="analytics-foot">Live on the site</span></div>
      <div className="analytics-card"><div className="analytics-icon"><FileJson2 size={17} /></div><span className="analytics-label">DRAFTS</span><strong>{loading ? "—" : draftCount}</strong><span className="analytics-foot">Not yet live</span></div>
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
        </div>
        <div className="form-two-col form-image-status">
          <label className="upload-field">Image <span className="upload-drop"><ImagePlus size={19} /><span>{imageFile?.name || "Choose an image to upload"}</span><small>JPG, PNG, WebP or AVIF · max 10 MB</small><input accept="image/jpeg,image/png,image/webp,image/avif" onChange={chooseImage} type="file" /></span></label>
          {(imagePreview || form.image_url) && <div className="image-preview"><Image alt="Prompt preview" fill sizes="100px" src={imagePreview || form.image_url} unoptimized={Boolean(imagePreview)} /><span>Image preview</span></div>}
          <div className="status-field"><span>Status</span><div className="status-switch"><button aria-pressed={form.status === "draft"} className={form.status === "draft" ? "active" : ""} onClick={() => setForm({ ...form, status: "draft" })} type="button">Draft</button><button aria-pressed={form.status === "published"} className={form.status === "published" ? "active" : ""} onClick={() => setForm({ ...form, status: "published" })} type="button">Published</button></div><p>Draft stays hidden; Published is live on the site.</p></div>
        </div>
        {!imageFile && form.image_url && <p className="existing-image-note">Current image is set. Choose a new image above to replace it.</p>}
        <div className="form-actions"><button className="button-primary" disabled={saving} type="submit">{saving ? "Saving…" : form.id ? "Save changes" : "Save prompt"} <ArrowUpRight size={14} /></button></div>
      </form>
    </section>

    <section className="admin-panel">
      <div className="admin-panel-heading"><div><p className="eyebrow"><span className="eyebrow-line" /> YOUR LIBRARY</p><h2>Manage prompts <span className="panel-count">{prompts.length}</span></h2></div><label className="admin-search"><Search size={15} /><input aria-label="Search admin prompts" onChange={(event) => setQuery(event.target.value)} placeholder="Search your library" value={query} /></label></div>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Prompt</th><th>Festival</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
        {loading ? <tr><td className="table-empty" colSpan={4}>Loading your library…</td></tr> : filteredPrompts.length === 0 ? <tr><td className="table-empty" colSpan={4}>{prompts.length ? "No prompts match this search." : "Your library is ready for its first prompt."}</td></tr> : filteredPrompts.map((prompt) => <tr key={prompt.id}>
          <td><div className="table-prompt"><Image alt="" className="table-thumb" height={42} src={prompt.image_url} width={34} /><span><strong>{prompt.title}</strong><small>{prompt.description || "No description"}</small></span></div></td>
          <td>{prompt.festival?.name || "—"}</td><td><span className={`status-pill ${prompt.status}`}>{prompt.status}</span></td>
          <td><div className="row-actions"><Link aria-label={`Quick view ${prompt.title}`} href={`/prompts/${prompt.id}`} target="_blank"><ArrowUpRight size={14} /></Link><button aria-label={`Edit ${prompt.title}`} onClick={() => editPrompt(prompt)} type="button"><Pencil size={14} /></button><button aria-label={`Delete ${prompt.title}`} onClick={() => setDeleteTarget(prompt)} type="button"><Trash2 size={14} /></button></div></td>
        </tr>)}
      </tbody></table></div>
    </section>

    <section className="admin-secondary-grid">
      <div className="admin-panel bulk-panel"><div className="admin-panel-heading"><div><p className="eyebrow"><span className="eyebrow-line" /> SAVE SOME TIME</p><h2>Bulk upload</h2></div><Upload className="secondary-heading-icon" size={18} /></div><p className="admin-panel-copy">Import a CSV or JSON file with image URLs, titles, prompts and festivals. New imports are added to your library.</p><div className="bulk-actions"><label className={`bulk-upload-button ${bulkLoading ? "disabled" : ""}`}><ArrowDownToLine size={15} />{bulkLoading ? "Importing…" : "Choose CSV or JSON"}<input accept=".csv,.json,text/csv,application/json" disabled={bulkLoading} onChange={importFile} type="file" /></label><a className="template-link" download="prompthussle-template.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent("title,description,prompt_text,image_url,festival\\n")}`}>Download CSV template <ArrowUpRight size={12} /></a></div></div>
      <div className="admin-panel settings-panel"><button aria-expanded={settingsOpen} className="settings-toggle" onClick={() => setSettingsOpen(!settingsOpen)} type="button"><span><p className="eyebrow"><span className="eyebrow-line" /> LIBRARY SETTINGS</p><h2>Festivals</h2></span><ChevronDown className={settingsOpen ? "rotate-chevron" : ""} size={17} /></button>{settingsOpen && <><p className="admin-panel-copy">Add a festival category for your prompts. Existing prompts are never changed.</p><form className="settings-form" onSubmit={addFestival}><input aria-label="New festival name" onChange={(event) => setCategoryName(event.target.value)} placeholder="e.g. Onam" required value={categoryName} /><button aria-label="Add festival" className="button-primary" type="submit"><CirclePlus size={15} /></button></form><div className="option-chips">{festivals.map((festival) => <span key={festival.id}>{festival.name}</span>)}</div></>}</div>
    </section>
    <div className="admin-footer"><span>Studio admin · Signed in as {name}</span><span>Changes are committed to your GitHub repository.</span></div>

    {deleteTarget && <div className="modal-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleteTarget(null); }}>
      <div className="confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-modal-title">
        <div className="confirm-modal-icon"><Trash2 size={20} /></div>
        <h3 id="delete-modal-title">Delete this prompt?</h3>
        <p>“{deleteTarget.title}” will be removed from your library and the public site. This cannot be undone.</p>
        <div className="confirm-modal-actions">
          <button className="modal-cancel" disabled={deleting} onClick={() => setDeleteTarget(null)} type="button">Cancel</button>
          <button className="modal-delete" disabled={deleting} onClick={() => void confirmDelete()} type="button">{deleting ? "Deleting…" : "Delete prompt"}</button>
        </div>
      </div>
    </div>}
  </main>;
}
