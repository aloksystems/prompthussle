"use client";

import { createAuthClient, type ReactBetterAuthClient } from "@neon/neon-js/auth";
import { BetterAuthReactAdapter } from "@neon/neon-js/auth/react/adapters";

let cached: ReactBetterAuthClient | undefined;

/**
 * Lazily create the Neon auth client. Importing this module never throws — the
 * client is only created when an auth method is actually invoked. This lets
 * pages render and build without the Neon Auth URL being present (useful for
 * previews/CI that don't share every env var), surfacing the config error only
 * when auth is used.
 */
export function getAuthClient(): ReactBetterAuthClient {
  if (!cached) {
    const url = process.env.NEXT_PUBLIC_NEON_AUTH_BASE_URL;
    if (!url || !url.trim()) {
      throw new Error("NEXT_PUBLIC_NEON_AUTH_BASE_URL must be configured.");
    }
    cached = createAuthClient(url, {
      adapter: BetterAuthReactAdapter({ fetchOptions: { credentials: "include" } }),
    });
  }
  return cached;
}

export async function authenticatedFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const { data, error } = await getAuthClient().getSession();
  if (error) throw error;

  const headers = new Headers(init.headers);
  const token = data?.session?.token;
  if (token) headers.set("Authorization", `Bearer ${token}`);

  return fetch(input, { ...init, headers });
}
