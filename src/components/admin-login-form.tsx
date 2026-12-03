"use client";

import { FormEvent, useCallback, useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const form = new FormData(event.currentTarget);
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: String(form.get("password") ?? "") }),
      });
      const body = await response.json() as { error?: string };
      if (!response.ok) throw new Error(body.error || "Incorrect password.");
      router.replace("/admin");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  return <form className="admin-login-form" onSubmit={submit}>
    <label>Admin password<input autoComplete="current-password" name="password" required type="password" /></label>
    {error && <p className="admin-form-error" role="alert">{error}</p>}
    <button className="button-primary" disabled={loading} type="submit">{loading ? "Signing in…" : "Sign in to studio"}</button>
  </form>;
}
