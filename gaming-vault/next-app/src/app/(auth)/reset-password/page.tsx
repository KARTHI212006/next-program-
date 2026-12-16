import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { getCurrentUserOptional } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Reset Password | GameVault 2.0",
  description: "Set a new password for your GameVault account.",
};

export default async function ResetPasswordPage() {
  const user = await getCurrentUserOptional();

  if (!user) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-[#262936] bg-[#14151B] p-6 shadow-xl sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-[#F5F5F5]">
          Reset link invalid or expired
        </h1>
        <p className="mt-2 text-sm text-[#9CA3AF]">
          Your password recovery session is missing or has expired. Request a new
          password reset link to continue.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/forgot-password"
            className="inline-flex items-center justify-center rounded-lg bg-[#547CFF] px-4 py-2.5 text-sm font-semibold text-[#08090D] transition-colors hover:bg-[#6B8EFF]"
          >
            Request New Link
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-lg border border-[#262936] bg-[#08090D] px-4 py-2.5 text-sm font-medium text-[#E5E7EB] transition-colors hover:border-[#547CFF]/60"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return <ResetPasswordForm />;
}
