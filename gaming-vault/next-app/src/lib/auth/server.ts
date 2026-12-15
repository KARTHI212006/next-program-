import { redirect } from "next/navigation";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type AuthUserSummary = {
  id: string;
  email: string | null;
};

/**
 * Ensures redirect targets stay within this application (prevents open redirects).
 */
export function sanitizeRedirectPath(
  rawPath: string | null | undefined,
  fallback = "/account"
): string {
  if (!rawPath) return fallback;
  const trimmed = rawPath.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\x00-\x1f\x7f]/.test(trimmed)
  ) {
    return fallback;
  }

  try {
    const url = new URL(trimmed, "http://localhost");
    if (url.origin !== "http://localhost") {
      return fallback;
    }
    return trimmed;
  } catch {
    return fallback;
  }
}

/**
 * Returns the authenticated user summary using Supabase `getUser()` server-side
 * verification, or `null` if unauthenticated or if Supabase env is not configured.
 */
export async function getCurrentUserOptional(): Promise<AuthUserSummary | null> {
  if (!hasPublicSupabaseEnv()) {
    return null;
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email ?? null,
    };
  } catch {
    return null;
  }
}

/**
 * Defense-in-depth server guard for protected pages and server actions.
 * Fails closed by redirecting to `/login` when unauthenticated or auth is unavailable.
 */
export async function requireAuthenticatedUser(
  redirectTo = "/account"
): Promise<AuthUserSummary> {
  const safeRedirect = sanitizeRedirectPath(redirectTo, "/account");

  if (!hasPublicSupabaseEnv()) {
    redirect(
      `/login?redirectTo=${encodeURIComponent(safeRedirect)}&error=auth_unavailable`
    );
  }

  const user = await getCurrentUserOptional();

  if (!user) {
    redirect(`/login?redirectTo=${encodeURIComponent(safeRedirect)}`);
  }

  return user;
}
