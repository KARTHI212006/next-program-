"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  loginAction,
  registerAction,
  type AuthActionState,
} from "@/app/(auth)/actions";

interface AuthFormProps {
  mode: "login" | "register";
  redirectTo?: string;
  initialError?: string;
}

const initialState: AuthActionState = {};

export function AuthForm({
  mode,
  redirectTo = "/account",
  initialError,
}: AuthFormProps) {
  const isRegister = mode === "register";
  const action = isRegister ? registerAction : loginAction;
  const [state, formAction, isPending] = useActionState(action, initialState);

  const errorMessage = state.message ? undefined : (state.error ?? initialError);
  const switchHref = `${
    isRegister ? "/login" : "/register"
  }?redirectTo=${encodeURIComponent(redirectTo)}`;

  return (
    <div className="w-full max-w-md rounded-2xl border border-[#262936] bg-[#14151B] p-6 shadow-xl sm:p-8">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center text-xs font-medium tracking-wide text-[#9CA3AF] transition-colors hover:text-[#F5F5F5]"
        >
          ← Back to GameVault
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#F5F5F5]">
          {isRegister ? "Create your account" : "Sign in to GameVault"}
        </h1>
        <p className="mt-1.5 text-sm text-[#9CA3AF]">
          {isRegister
            ? "Save games to your personal wishlist and manage your profile."
            : "Access your wishlist and account settings."}
        </p>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-[#E63946]/40 bg-[#E63946]/10 px-4 py-3 text-sm text-[#FCA5A5]"
        >
          {errorMessage}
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
        <input type="hidden" name="redirectTo" value={redirectTo} />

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

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[#E5E7EB]"
            >
              Password
            </label>
            {!isRegister ? (
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[#7C9BFF] transition-colors hover:text-[#A5B8FF]"
              >
                Forgot password?
              </Link>
            ) : null}
          </div>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            required
            minLength={isRegister ? 8 : undefined}
            disabled={isPending}
            placeholder={isRegister ? "At least 8 characters" : "••••••••"}
            className="w-full rounded-lg border border-[#262936] bg-[#08090D] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#6B7280] outline-none transition-colors focus:border-[#547CFF] focus:ring-2 focus:ring-[#547CFF]/30 disabled:opacity-60"
          />
        </div>

        {isRegister ? (
          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-1.5 block text-sm font-medium text-[#E5E7EB]"
            >
              Confirm password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              disabled={isPending}
              placeholder="Re-enter your password"
              className="w-full rounded-lg border border-[#262936] bg-[#08090D] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#6B7280] outline-none transition-colors focus:border-[#547CFF] focus:ring-2 focus:ring-[#547CFF]/30 disabled:opacity-60"
            />
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isPending}
          className="mt-2 w-full cursor-pointer rounded-lg bg-[#547CFF] px-4 py-2.5 text-sm font-semibold text-[#08090D] transition-colors hover:bg-[#6B8EFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#547CFF] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending
            ? isRegister
              ? "Creating account..."
              : "Signing in..."
            : isRegister
            ? "Create Account"
            : "Sign In"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#9CA3AF]">
        {isRegister ? "Already have an account? " : "Don't have an account? "}
        <Link
          href={switchHref}
          className="font-medium text-[#7C9BFF] transition-colors hover:text-[#A5B8FF]"
        >
          {isRegister ? "Sign in" : "Create one"}
        </Link>
      </p>
    </div>
  );
}
