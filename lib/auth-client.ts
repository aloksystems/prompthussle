"use client";

import { createAuthClient } from "@neon/neon-js/auth";
import { BetterAuthReactAdapter } from "@neon/neon-js/auth/react/adapters";

const authUrl = process.env.NEXT_PUBLIC_NEON_AUTH_BASE_URL;

if (!authUrl) {
  throw new Error("NEXT_PUBLIC_NEON_AUTH_BASE_URL must be configured.");
}

export const authClient = createAuthClient(authUrl, {
  adapter: BetterAuthReactAdapter({
    fetchOptions: { credentials: "include" },
  }),
});

export async function authenticatedFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const { data, error } = await authClient.getSession();
  if (error) throw error;

  const headers = new Headers(init.headers);
  const token = data?.session?.token;
  if (token) headers.set("Authorization", `Bearer ${token}`);

  return fetch(input, { ...init, headers });
}
