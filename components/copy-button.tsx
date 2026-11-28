"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { authenticatedFetch } from "@/lib/auth-client";

export function CopyButton({ promptId, promptText, large = false }: { promptId: string; promptText: string; large?: boolean }) {
  const [copied, setCopied] = useState(false);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(promptText);
    } catch {
      toast.error("Clipboard access was blocked. Select and copy the prompt text instead.");
      return;
    }

    try {
      const response = await authenticatedFetch(`/api/prompts/${promptId}/copy`, { method: "POST" });
      if (!response.ok) throw new Error("Copy saved locally, but activity could not be recorded.");
      setCopied(true);
      toast.success("Prompt copied! Paste it in ChatGPT or Gemini.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Prompt copied, but activity could not be recorded.");
    }
  }

  return (
    <button type="button" onClick={copyPrompt} aria-live="polite" className={`inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold text-white shadow-sm transition active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${copied ? "bg-[var(--success)] hover:bg-green-700" : "bg-[var(--primary)] hover:bg-[var(--primary-hover)]"} ${large ? "h-12 w-full px-6 text-base" : "h-10 px-4 text-sm"}`}>
      {copied ? <Check size={18} /> : <Copy size={17} />}
      {copied ? "Copied!" : "Copy Prompt"}
    </button>
  );
}
