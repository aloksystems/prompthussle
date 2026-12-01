"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authenticatedFetch, getAuthClient } from "@/lib/auth-client";

export function LoginOptions({ next }: { next: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const returnTo = next.startsWith("/") && !next.startsWith("//") ? next : "/";

  useEffect(() => {
    let active = true;
    getAuthClient().getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        if (active && data?.user) router.replace(returnTo);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(error instanceof Error ? error.message : "Could not check your sign-in status.");
      });
    return () => { active = false; };
  }, [returnTo, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrorMessage(null);
    try {
      const result = mode === "signup"
        ? await getAuthClient().signUp.email({ name: name.trim(), email: email.trim(), password })
        : await getAuthClient().signIn.email({ email: email.trim(), password });
      if (result.error) throw new Error(result.error.message || "Authentication failed.");

      const { data: sessionData, error: sessionError } = await getAuthClient().getSession();
      if (sessionError) throw sessionError;
      if (!sessionData?.user) throw new Error("Authentication succeeded but the session could not be loaded.");

      const profileResponse = await authenticatedFetch("/api/me");
      if (!profileResponse.ok) {
        const result = await profileResponse.json() as { error?: string };
        throw new Error(result.error || "Could not initialize your account.");
      }

      toast.success(mode === "signup" ? "Your account is ready." : "Welcome back.");
      router.replace(returnTo);
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Authentication failed. Please try again.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-6">
      <form onSubmit={submit} className="grid gap-4">
        <h2 className="text-center text-sm font-semibold text-stone-700">{mode === "signup" ? "Create your account" : "Sign in to your account"}</h2>
        {mode === "signup" && (
          <label className="grid gap-1.5 text-sm font-medium">
            Name
            <input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} className="h-11 rounded-lg border border-border bg-background px-3 font-normal outline-none focus:border-primary" />
          </label>
        )}
        <label className="grid gap-1.5 text-sm font-medium">
          Email
          <span className="relative">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} className="h-11 w-full rounded-lg border border-border bg-background pl-9 pr-3 font-normal outline-none focus:border-primary" />
          </span>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Password
          <input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} maxLength={128} className="h-11 rounded-lg border border-border bg-background px-3 font-normal outline-none focus:border-primary" />
          {mode === "signup" && <span className="text-xs font-normal text-muted">Use at least 8 characters.</span>}
        </label>
        {errorMessage && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{errorMessage}</p>}
        <Button type="submit" disabled={pending} className="h-12 w-full">
          {pending ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        {mode === "signup" ? "Already have an account?" : "New to PromptHussle?"}{" "}
        <button type="button" onClick={() => { setErrorMessage(null); setMode(mode === "signup" ? "signin" : "signup"); }} className="font-semibold text-primary hover:underline">
          {mode === "signup" ? "Sign in" : "Create account"}
        </button>
      </p>
      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-muted"><ShieldCheck size={14} /> Your password is securely managed by Neon Auth.</p>
    </div>
  );
}
