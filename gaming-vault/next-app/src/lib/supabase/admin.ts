import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getPublicEnv, hasPublicSupabaseEnv } from "@/lib/env";

if (typeof window !== "undefined") {
  throw new Error(
    "[Security] src/lib/supabase/admin.ts is server-only and cannot be imported in a client/browser bundle."
  );
}

/**
 * Returns true when both public Supabase env vars and `SUPABASE_SERVICE_ROLE_KEY`
 * are configured on the server.
 */
export function hasServiceRoleEnv(): boolean {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return hasPublicSupabaseEnv() && Boolean(serviceRoleKey);
}

/**
 * Creates a server-only Supabase client authenticated with `SUPABASE_SERVICE_ROLE_KEY`.
 * Bypasses RLS for trusted server workflows (order fulfillment, webhooks, reconciliation).
 *
 * NEVER import or call this from Client Components (`"use client"`).
 */
export function createAdminClient(): SupabaseClient {
  if (typeof window !== "undefined") {
    throw new Error(
      "[Security] createAdminClient() cannot be invoked in a browser context."
    );
  }

  const { NEXT_PUBLIC_SUPABASE_URL } = getPublicEnv();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!serviceRoleKey) {
    throw new Error(
      "Missing required server-only environment variable: SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  return createClient(NEXT_PUBLIC_SUPABASE_URL, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
