"use client";

import { createAuthClient, type ReactBetterAuthClient } from "@neon/neon-js/auth";
import { BetterAuthReactAdapter } from "@neon/neon-js/auth/react/adapters";

function getAuthUrl() {
  const url = process.env.NEXT_PUBLIC_NEON_AUTH_BASE_URL;
  return url && url.trim() ? url : null;
}

let cached: ReactBetterAuthClient | undefined;

const handler: ProxyHandler<object> = {
  get(_target, prop) {
    // Avoid being treated as a thenable by promise utilities.
    if (prop === "then") return undefined;

    const url = getAuthUrl();
    if (!url) throw new Error("NEXT_PUBLIC_NEON_AUTH_BASE_URL must be configured.");

    cached ??= createAuthClient(url, {
      adapter: BetterAuthReactAdapter({ fetchOptions: { credentials: "include" } }),
    }) as ReactBetterAuthClient;

    const value = Reflect.get(cached, prop);
    // Bind methods to the real client so `this` resolves correctly.
    return typeof value === "function" ? value.bind(cached) : value;
  },
};

/**
 * Lazy auth client. Importing this module never throws — the client is only
 * created when an auth method is actually invoked. This lets pages render and
 * build without the Neon Auth URL being present (useful for previews/CI that
 * don't share every env var), surfacing the config error only when auth is used.
 */
export const authClient = new Proxy({}, handler) as unknown as ReactBetterAuthClient;

export async function authenticatedFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const { data, error } = await authClient.getSession();
  if (error) throw error;

  const headers = new Headers(init.headers);
  const token = data?.session?.token;
  if (token) headers.set("Authorization", `Bearer ${token}`);

  return fetch(input, { ...init, headers });
}
