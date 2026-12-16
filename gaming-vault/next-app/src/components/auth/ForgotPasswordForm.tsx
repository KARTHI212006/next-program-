"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  forgotPasswordAction,
  type AuthActionState,
} from "@/app/(auth)/actions";

const initialState: AuthActionState = {};

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    forgotPasswordAction,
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
          Reset your password
        </h1>
        <p className="mt-1.5 text-sm text-[#9CA3AF]">
          Enter your account email and we&apos;ll send you a secure recovery link.
        </p>
      </div>

      {state.error && !state.message ? (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-[#E63946]/40 bg-[#E63946]/10 px-4 py-3 text-sm text-[#FCA5A5]"
        >
          {state.error}
        </div>
      ) : null}

      {state.message ? (
        <div
          role="status"
          className="mb-4 rounded-lg border border-[#547CFF]/40 bg-[#547CFF]/10 px-4 py-3 text-sm text-[#BFDBFE]"
        >
          {state.message}
        </div>
      ) : null}

      <form action={formAction} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-medium text-[#E5E7EB]"
          >
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={isPending}
            placeholder="you@example.com"
            className="w-full rounded-lg border border-[#262936] bg-[#08090D] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#6B7280] outline-none transition-colors focus:border-[#547CFF] focus:ring-2 focus:ring-[#547CFF]/30 disabled:opacity-60"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="mt-2 w-full cursor-pointer rounded-lg bg-[#547CFF] px-4 py-2.5 text-sm font-semibold text-[#08090D] transition-colors hover:bg-[#6B8EFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#547CFF] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Sending link..." : "Send Reset Link"}
        </button>
      </form>
    </div>
  );
}
