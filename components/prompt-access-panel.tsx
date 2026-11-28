"use client";

import { CopyButton } from "@/components/copy-button";

type Props = {
  promptId: string;
  promptText: string;
};

export function PromptAccessPanel({ promptId, promptText }: Props) {
  return (
    <section id="prompt-content" className="mt-6 scroll-mt-24 rounded-2xl border border-border bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div><h2 className="font-heading text-lg font-semibold">The prompt</h2><p className="mt-0.5 text-xs text-muted">Copy and paste into your favourite AI image tool</p></div>
        {promptText && <CopyButton promptId={promptId} promptText={promptText} />}
      </div>
      <div className="relative mt-4">
        <div className="max-h-[300px] overflow-auto rounded-xl bg-[#1c1917] p-4 font-mono text-[13px] leading-[1.7] text-stone-100">
          {promptText}
        </div>
      </div>
    </section>
  );
}
