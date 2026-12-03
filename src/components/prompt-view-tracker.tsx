"use client";

import { useEffect } from "react";
import { trackPromptEvent } from "@/lib/track-prompt-event";

export function PromptViewTracker({ promptId }: { promptId: string }) {
  useEffect(() => { void trackPromptEvent(promptId, "view"); }, [promptId]);
  return null;
}
