"use client";

import { useEffect, useState, type ReactNode } from "react";
import { authenticatedFetch, getAuthClient } from "@/lib/auth-client";

export function ProStatus({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<"loading" | "active" | "inactive" | "error">("loading");

  useEffect(() => {
    let active = true;
    async function check() {
      try {
        const { data: session, error: sessionError } = await getAuthClient().getSession();
        if (sessionError) throw sessionError;
        if (!session?.user) {
          if (active) setStatus("inactive");
          return;
        }
        const response = await authenticatedFetch("/api/me");
        if (!response.ok) {
          const result = await response.json() as { error?: string };
          throw new Error(result.error ?? "Could not check your membership.");
        }
        const result = await response.json() as { user?: { isPro: boolean } };
        if (active) setStatus(result.user?.isPro ? "active" : "inactive");
      } catch {
        if (active) setStatus("error");
      }
    }
    void check();
    return () => { active = false; };
  }, []);

  if (status === "loading") return <p className="mx-auto mt-9 max-w-4xl text-center text-sm text-muted">Checking your membership…</p>;
  if (status === "active") return <p className="mx-auto mt-9 max-w-4xl rounded-xl bg-green-50 p-4 text-center text-sm font-semibold text-green-800">Your Pro membership is active.</p>;
  if (status === "error") return <p role="alert" className="mx-auto mt-9 max-w-4xl rounded-xl border border-rose-200 bg-rose-50 p-4 text-center text-sm text-rose-800">Could not check your membership. Refresh the page to try again.</p>;
  return <>{children}</>;
}
