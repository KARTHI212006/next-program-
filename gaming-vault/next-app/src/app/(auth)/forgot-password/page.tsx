import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { getCurrentUserOptional } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Forgot Password | GameVault 2.0",
  description: "Request a password reset link for your GameVault account.",
};

export default async function ForgotPasswordPage() {
  const user = await getCurrentUserOptional();
  if (user) {
    redirect("/account");
  }

  return <ForgotPasswordForm />;
}
