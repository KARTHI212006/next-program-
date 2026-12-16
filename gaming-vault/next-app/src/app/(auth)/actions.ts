"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { sanitizeRedirectPath } from "@/lib/auth/server";

export type AuthActionState = {
  error?: string;
  message?: string;
};

function getRequestOrigin(): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (siteUrl) {
    try {
      const parsed = new URL(siteUrl);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.origin;
      }
    } catch {
      // Fall through to VERCEL_URL / local dev fallback
    }
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    const normalized = vercelUrl.replace(/^https?:\/\//, "");
    try {
      const parsed = new URL(`https://${normalized}`);
      return parsed.origin;
    } catch {
      // Fall through to local dev check
    }
  }

  if (process.env.NODE_ENV !== "production") {
    return "http://localhost:3000";
  }

  throw new Error(
    "Site origin is not configured. Set NEXT_PUBLIC_SITE_URL in production."
  );
}

function mapLoginError(error: { message?: string; status?: number }): string {
  const msg = error.message?.toLowerCase() ?? "";
  if (
    error.status === 429 ||
    msg.includes("rate limit") ||
    msg.includes("too many")
  ) {
    return "Too many sign-in attempts. Please wait a moment and try again.";
  }
  return "Invalid email or password.";
}

function mapRegisterError(error: {
  message?: string;
  status?: number;
}): string {
  const msg = error.message?.toLowerCase() ?? "";
  if (
    error.status === 429 ||
    msg.includes("rate limit") ||
    msg.includes("too many")
  ) {
    return "Too many registration attempts. Please wait a moment and try again.";
  }
  if (msg.includes("password")) {
    return "Password does not meet security requirements. Please choose a stronger password.";
  }
  return "Unable to complete registration. Please check your details and try again.";
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!hasPublicSupabaseEnv()) {
    return {
      error:
        "Authentication is currently unavailable. Configure Supabase environment variables to sign in.",
    };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const redirectTo = sanitizeRedirectPath(
    String(formData.get("redirectTo") ?? ""),
    "/account"
  );

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { error: mapLoginError(error) };
    }
  } catch {
    return {
      error: "Unable to sign in right now. Please try again later.",
    };
  }

  revalidatePath("/", "layout");
  redirect(redirectTo);
}

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!hasPublicSupabaseEnv()) {
    return {
      error:
        "Registration is currently unavailable. Configure Supabase environment variables to create an account.",
    };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  const redirectTo = sanitizeRedirectPath(
    String(formData.get("redirectTo") ?? ""),
    "/account"
  );

  if (!email || !email.includes("@")) {
    return { error: "Please enter a valid email address." };
  }

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters long." };
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match." };
  }

  let hasSession = false;
  try {
    const origin = getRequestOrigin();
    const emailRedirectTo = `${origin}/auth/callback?next=${encodeURIComponent(
      redirectTo
    )}`;

    const supabase = await createClient();
    // Role is never accepted from the client; DB trigger assigns 'user' by default.
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo,
      },
    });

    if (error) {
      return { error: mapRegisterError(error) };
    }

    hasSession = Boolean(data.session);
  } catch {
    return {
      error: "Unable to create account right now. Please try again later.",
    };
  }

  if (hasSession) {
    revalidatePath("/", "layout");
    redirect(redirectTo);
  }

  return {
    message:
      "Account created. Please check your email for a confirmation link before signing in.",
  };
}

export async function logoutAction(): Promise<void> {
  if (hasPublicSupabaseEnv()) {
    try {
      const supabase = await createClient();
      await supabase.auth.signOut();
    } catch {
      // Proceed with local revalidation and redirect even if remote sign-out fails
    }
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function forgotPasswordAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!hasPublicSupabaseEnv()) {
    return {
      error:
        "Password reset is currently unavailable. Configure Supabase environment variables to continue.",
    };
  }

  const email = String(formData.get("email") ?? "").trim();
  if (!email || !email.includes("@")) {
    return { error: "Please enter a valid email address." };
  }

  try {
    const origin = getRequestOrigin();
    const redirectTo = `${origin}/auth/callback?next=${encodeURIComponent(
      "/reset-password"
    )}`;

    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    });

    if (error) {
      const msg = error.message?.toLowerCase() ?? "";
      if (
        error.status === 429 ||
        msg.includes("rate limit") ||
        msg.includes("too many")
      ) {
        return {
          error:
            "Too many password reset requests. Please wait a moment and try again.",
        };
      }
      // Return generic message to prevent email enumeration.
    }
  } catch {
    return {
      error: "Unable to process password reset right now. Please try again later.",
    };
  }

  return {
    message:
      "If an account exists for that email address, we have sent a password reset link.",
  };
}

export async function resetPasswordAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!hasPublicSupabaseEnv()) {
    return {
      error:
        "Password reset is currently unavailable. Configure Supabase environment variables to continue.",
    };
  }

  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters long." };
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match." };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return {
        error:
          "Your password reset session has expired or is invalid. Please request a new reset link.",
      };
    }

    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      const msg = error.message?.toLowerCase() ?? "";
      if (msg.includes("same password") || msg.includes("different")) {
        return {
          error: "New password must be different from your current password.",
        };
      }
      if (msg.includes("password")) {
        return {
          error:
            "Password does not meet security requirements. Please choose a stronger password.",
        };
      }
      return {
        error: "Unable to update password right now. Please try again.",
      };
    }
  } catch {
    return {
      error: "Unable to update password right now. Please try again later.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/account?message=password_updated");
}
