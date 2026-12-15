import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import {
  getCurrentUserOptional,
  sanitizeRedirectPath,
} from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Create Account | GameVault",
  description: "Create a GameVault account to build and manage your wishlist.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>;
}) {
  const params = await searchParams;
  const redirectTo = sanitizeRedirectPath(params.redirectTo, "/account");
  const user = await getCurrentUserOptional();

  if (user) {
    redirect(redirectTo);
  }

  return <AuthForm mode="register" redirectTo={redirectTo} />;
}
