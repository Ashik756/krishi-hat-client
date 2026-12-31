"use client";

import { createAuthClient } from "better-auth/react";

// baseURL defaults to the current origin; /api/auth/* is rewritten to the Express server.
export const authClient = createAuthClient();

// Returns the BetterAuth JWT for Authorization: Bearer headers.
export async function getJwt() {
  const res = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
  if (!res.ok) return null;
  const data = await res.json().catch(() => ({}));
  return data.token || null;
}
