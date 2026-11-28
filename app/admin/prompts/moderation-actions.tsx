"use client";

import { useState } from "react";
import { Check, LoaderCircle, Star, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authenticatedFetch } from "@/lib/auth-client";

export function ModerationActions({ promptId }: { promptId: string }) {
  const [busy, setBusy] = useState(false);

  async function act(action: "approve" | "reject" | "feature") {
    setBusy(true);
    try {
      const response = await authenticatedFetch(`/api/admin/prompts/${promptId}/${action}`, {
        method: "POST",
        headers: action === "feature" ? { "Content-Type": "application/json" } : undefined,
        body: action === "feature" ? JSON.stringify({ featured: true }) : undefined,
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? `Could not ${action} this prompt.`);
      toast.success(action === "approve" ? "Prompt approved and published." : action === "reject" ? "Prompt rejected." : "Prompt featured on the home page.");
      if (action !== "feature") window.location.reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : `Could not ${action} this prompt.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" onClick={() => act("approve")} disabled={busy}><Check size={15} /> Approve</Button>
      <Button size="sm" variant="premium" onClick={() => act("feature")} disabled={busy}><Star size={15} /> Feature</Button>
      <Button size="sm" variant="secondary" onClick={() => act("reject")} disabled={busy}><X size={15} /> Reject</Button>
      {busy && <LoaderCircle size={16} className="animate-spin self-center text-muted" />}
    </div>
  );
}
