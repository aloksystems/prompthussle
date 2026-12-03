"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Bookmark, Check, Copy } from "lucide-react";
import { Prompt } from "@/lib/prompts";
import { trackPromptEvent } from "@/lib/track-prompt-event";

const tools = [
  { name: "ChatGPT", href: "https://chatgpt.com/" },
  { name: "Midjourney", href: "https://www.midjourney.com/" },
  { name: "Claude", href: "https://claude.ai/new" },
  { name: "Stable Diffusion", href: "https://stability.ai/" },
];

const SAVED_KEY = "ph_saved_prompts";

function readSaved(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SAVED_KEY);
    const parsed = raw ? JSON.parse(raw) as unknown : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function PromptDetailActions({ prompt }: { prompt: Prompt }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(readSaved().includes(prompt.id));
  }, [prompt.id]);

  const copy = useCallback(async () => {
    setCopied(true);
    try {
      await navigator.clipboard.writeText(prompt.promptText);
      void trackPromptEvent(prompt.id, "copy");
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }, [prompt.id, prompt.promptText]);

  const openTool = useCallback(async (href: string) => {
    setCopied(true);
    let copyRequest: Promise<void>;
    try {
      copyRequest = navigator.clipboard.writeText(prompt.promptText);
    } catch {
      setCopied(false);
      setCopyError(true);
      window.open(href, "_blank", "noopener,noreferrer");
      return;
    }
    window.open(href, "_blank", "noopener,noreferrer");
    try {
      await copyRequest;
      void trackPromptEvent(prompt.id, "copy");
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }, [prompt.id, prompt.promptText]);

  const toggleSave = useCallback(() => {
    const current = readSaved();
    const next = current.includes(prompt.id) ? current.filter((id) => id !== prompt.id) : [...current, prompt.id];
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    setSaved(next.includes(prompt.id));
  }, [prompt.id]);

  return (
    <>
      <button className="button-primary detail-copy" onClick={copy} type="button">{copied ? <Check size={17} /> : <Copy size={17} />}{copied ? "Prompt copied" : "Copy this prompt"}</button>
      {copyError && <p className="copy-error" role="alert">Clipboard access was blocked. Select and copy the prompt text above.</p>}
      <div className="tool-launcher">
        <p className="detail-label">MAKE SOMETHING WITH IT</p>
        <div className="tool-launcher-buttons">
          {tools.map((tool) => <button key={tool.name} onClick={() => openTool(tool.href)} type="button">{tool.name}<ArrowUpRight size={13} /></button>)}
        </div>
        <p className="tool-note">We’ll copy the prompt, then open your tool in a new tab.</p>
      </div>
      <button aria-pressed={saved} className="save-prompt" onClick={toggleSave} type="button"><Bookmark fill={saved ? "currentColor" : "none"} size={16} /> {saved ? "Saved on this device" : "Save this prompt"}</button>
    </>
  );
}
