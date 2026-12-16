"use server";

import { revalidatePath } from "next/cache";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type AccountActionState = {
  error?: string;
  message?: string;
};

const HANDLE_PATTERN = /^[a-zA-Z0-9_-]{3,24}$/;

export async function updateProfileAction(
  _prevState: AccountActionState,
  formData: FormData
): Promise<AccountActionState> {
  if (!hasPublicSupabaseEnv()) {
    return {
      error: "Account updates are unavailable because authentication is not configured.",
    };
  }

  const displayName = String(formData.get("displayName") ?? "").trim();
  const rawHandle = String(formData.get("handle") ?? "").trim();
  const handle = rawHandle.replace(/^@/, "");

  if (displayName.length < 2 || displayName.length > 60) {
    return {
      error: "Display name must be between 2 and 60 characters.",
    };
  }

  if (handle && !HANDLE_PATTERN.test(handle)) {
    return {
      error:
        "Handle must be 3–24 characters using only letters, numbers, underscores, or hyphens.",
    };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { error: "Your session has expired. Please sign in again." };
    }

    // Update user_profiles.display_name (RLS enforces own row and prevents role changes).
    const { error: profileError } = await supabase
      .from("user_profiles")
      .update({ display_name: displayName })
      .eq("id", user.id);

    if (profileError) {
      return { error: "Unable to save profile details right now." };
    }

    const { error: metadataError } = await supabase.auth.updateUser({
      data: {
        display_name: displayName,
        handle: handle || null,
      },
    });

    if (metadataError) {
      return { error: "Profile saved, but handle metadata could not be updated." };
    }
  } catch {
    return { error: "Unable to update profile right now. Please try again." };
  }

  revalidatePath("/account");
  return { message: "Profile updated successfully." };
}

export async function updatePasswordAction(
  _prevState: AccountActionState,
  formData: FormData
): Promise<AccountActionState> {
  if (!hasPublicSupabaseEnv()) {
    return {
      error: "Password updates are unavailable because authentication is not configured.",
    };
  }

  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (newPassword.length < 8) {
    return { error: "New password must be at least 8 characters long." };
  }

  if (newPassword !== confirmPassword) {
    return { error: "Passwords do not match." };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { error: "Your session has expired. Please sign in again." };
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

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
      return { error: "Unable to update password right now." };
    }
  } catch {
    return { error: "Unable to update password right now. Please try again." };
  }

  revalidatePath("/account");
  return { message: "Password updated successfully." };
}

export async function updatePreferencesAction(
  _prevState: AccountActionState,
  formData: FormData
): Promise<AccountActionState> {
  if (!hasPublicSupabaseEnv()) {
    return {
      error: "Preference updates are unavailable because authentication is not configured.",
    };
  }

  const orderUpdates = formData.get("orderUpdates") === "on";
  const releaseAlerts = formData.get("releaseAlerts") === "on";
  const publicProfile = formData.get("publicProfile") === "on";

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { error: "Your session has expired. Please sign in again." };
    }

    const { error } = await supabase.auth.updateUser({
      data: {
        preferences: {
          orderUpdates,
          releaseAlerts,
          publicProfile,
        },
      },
    });

    if (error) {
      return { error: "Unable to save preferences right now." };
    }
  } catch {
    return { error: "Unable to save preferences right now. Please try again." };
  }

  revalidatePath("/account");
  return { message: "Account preferences saved." };
}
