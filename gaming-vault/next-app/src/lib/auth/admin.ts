import { redirect } from "next/navigation";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { sanitizeRedirectPath } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

export type AdminUserSummary = {
  id: string;
  email: string | null;
  displayName: string | null;
  role: "admin";
};

/**
 * Verifies the current user via Supabase `getUser()` and checks
 * `public.user_profiles.role === 'admin'` on the server.
 *
 * Never auto-grants admin by email, user metadata, or client state.
 * Returns `null` when unauthenticated, non-admin, or when Supabase is unavailable.
 */
export async function getAdminUserOptional(): Promise<AdminUserSummary | null> {
  if (!hasPublicSupabaseEnv()) {
    return null;
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from("user_profiles")
      .select("id, email, display_name, role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profile || profile.role !== "admin") {
      return null;
    }

    return {
      id: user.id,
      email: profile.email ?? user.email ?? null,
      displayName: profile.display_name ?? null,
      role: "admin",
    };
  } catch {
    return null;
  }
}

/**
 * Defense-in-depth server guard for `/admin` pages and admin Server Actions.
 * Fails closed:
 * - Redirects to `/login?error=auth_unavailable` if Supabase env is missing or auth throws.
 * - Redirects to `/login` if unauthenticated.
 * - Redirects to `/account?error=forbidden` if authenticated without `role === 'admin'`.
 */
export async function requireAdminUser(
  redirectTo = "/admin"
): Promise<AdminUserSummary> {
  const safeRedirect = sanitizeRedirectPath(redirectTo, "/admin");

  if (!hasPublicSupabaseEnv()) {
    redirect(
      `/login?redirectTo=${encodeURIComponent(safeRedirect)}&error=auth_unavailable`
    );
  }

  let userId: string | null = null;
  let userEmail: string | null = null;
  let supabase;

  try {
    supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (!error && user) {
      userId = user.id;
      userEmail = user.email ?? null;
    }
  } catch {
    redirect(
      `/login?redirectTo=${encodeURIComponent(safeRedirect)}&error=auth_unavailable`
    );
  }

  if (!userId) {
    redirect(`/login?redirectTo=${encodeURIComponent(safeRedirect)}`);
  }

  const { data: profile, error: profileError } = await supabase
    .from("user_profiles")
    .select("id, email, display_name, role")
    .eq("id", userId)
    .maybeSingle();

  if (profileError || !profile || profile.role !== "admin") {
    redirect("/account?error=forbidden");
  }

  return {
    id: userId,
    email: profile.email ?? userEmail,
    displayName: profile.display_name ?? null,
    role: "admin",
  };
}
