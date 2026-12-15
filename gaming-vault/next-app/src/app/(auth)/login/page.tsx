import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import {
  getCurrentUserOptional,
  sanitizeRedirectPath,
} from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Sign In | GameVault",
  description: "Sign in to access your GameVault wishlist and account.",
};

function mapAuthError(code?: string): string | undefined {
  switch (code) {
    case "auth_callback_failed":
      return "Email verification or sign-in link expired. Please try signing in again.";
    case "auth_unavailable":
      return "Authentication is unavailable because Supabase environment variables are not configured.";
    default:
      return undefined;
  }
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string; error?: string }>;
}) {
  const params = await searchParams;
  const redirectTo = sanitizeRedirectPath(params.redirectTo, "/account");
  const user = await getCurrentUserOptional();

  if (user) {
    redirect(redirectTo);
  }

  return (
    <AuthForm
      mode="login"
      redirectTo={redirectTo}
      initialError={mapAuthError(params.error)}
    />
  );
}
