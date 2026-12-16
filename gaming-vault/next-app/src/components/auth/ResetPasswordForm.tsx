"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  resetPasswordAction,
  type AuthActionState,
} from "@/app/(auth)/actions";

const initialState: AuthActionState = {};

export function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    resetPasswordAction,
    initialState
  );

  return (
    <div className="w-full max-w-md rounded-2xl border border-[#262936] bg-[#14151B] p-6 shadow-xl sm:p-8">
      <div className="mb-6">
        <Link
          href="/login"
          className="inline-flex items-center text-xs font-medium tracking-wide text-[#9CA3AF] transition-colors hover:text-[#F5F5F5]"
        >
          ← Back to Sign In
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#F5F5F5]">
          Choose a new password
        </h1>
        <p className="mt-1.5 text-sm text-[#9CA3AF]">
          Enter a strong password (at least 8 characters) to secure your account.
        </p>
      </div>

      {state.error ? (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-[#E63946]/40 bg-[#E63946]/10 px-4 py-3 text-sm text-[#FCA5A5]"
        >
          {state.error}
        </div>
      ) : null}

      <form action={formAction} className="space-y-4">
        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-sm font-medium text-[#E5E7EB]"
          >
            New password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            disabled={isPending}
            placeholder="At least 8 characters"
            className="w-full rounded-lg border border-[#262936] bg-[#08090D] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#6B7280] outline-none transition-colors focus:border-[#547CFF] focus:ring-2 focus:ring-[#547CFF]/30 disabled:opacity-60"
          />
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-1.5 block text-sm font-medium text-[#E5E7EB]"
          >
            Confirm new password
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            disabled={isPending}
            placeholder="Re-enter your new password"
            className="w-full rounded-lg border border-[#262936] bg-[#08090D] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#6B7280] outline-none transition-colors focus:border-[#547CFF] focus:ring-2 focus:ring-[#547CFF]/30 disabled:opacity-60"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="mt-2 w-full cursor-pointer rounded-lg bg-[#547CFF] px-4 py-2.5 text-sm font-semibold text-[#08090D] transition-colors hover:bg-[#6B8EFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#547CFF] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Updating password..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}
