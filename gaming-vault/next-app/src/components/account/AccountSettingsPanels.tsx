"use client";

import { useActionState } from "react";
import { KeyRound, SlidersHorizontal, UserPen } from "lucide-react";
import {
  updatePasswordAction,
  updatePreferencesAction,
  updateProfileAction,
  type AccountActionState,
} from "@/app/(storefront)/account/actions";

export type AccountPreferences = {
  orderUpdates: boolean;
  releaseAlerts: boolean;
  publicProfile: boolean;
};

interface AccountSettingsPanelsProps {
  initialDisplayName: string;
  initialHandle: string;
  initialPreferences: AccountPreferences;
}

const initialState: AccountActionState = {};

function ActionFeedback({ state }: { state: AccountActionState }) {
  if (state.error) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-crimson/40 bg-crimson/10 px-3.5 py-2.5 text-xs text-red-200"
      >
        {state.error}
      </div>
    );
  }
  if (state.message) {
    return (
      <div
        role="status"
        className="rounded-lg border border-electric-blue/40 bg-electric-blue/10 px-3.5 py-2.5 text-xs text-blue-200"
      >
        {state.message}
      </div>
    );
  }
  return null;
}

export function AccountSettingsPanels({
  initialDisplayName,
  initialHandle,
  initialPreferences,
}: AccountSettingsPanelsProps) {
  const [profileState, profileAction, isProfilePending] = useActionState(
    updateProfileAction,
    initialState
  );
  const [passwordState, passwordAction, isPasswordPending] = useActionState(
    updatePasswordAction,
    initialState
  );
  const [prefsState, prefsAction, isPrefsPending] = useActionState(
    updatePreferencesAction,
    initialState
  );

  return (
    <div className="space-y-6">
      {/* Profile Settings */}
      <section
        aria-labelledby="profile-settings-heading"
        className="rounded-xl border border-vault-border bg-vault-surface p-6"
      >
        <div className="mb-4 flex items-center gap-2">
          <UserPen className="h-4 w-4 text-electric-blue" aria-hidden="true" />
          <h2
            id="profile-settings-heading"
            className="text-base font-semibold text-vault-text"
          >
            Profile Details
          </h2>
        </div>

        <form action={profileAction} className="space-y-4">
          <ActionFeedback state={profileState} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="displayName"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400"
              >
                Display Name
              </label>
              <input
                id="displayName"
                name="displayName"
                type="text"
                required
                minLength={2}
                maxLength={60}
                defaultValue={initialDisplayName}
                disabled={isProfilePending}
                placeholder="Your gamer tag or name"
                className="w-full rounded-lg border border-vault-border bg-vault-elevated px-3.5 py-2 text-sm text-vault-text placeholder-slate-500 outline-none transition-colors focus:border-electric-blue"
              />
            </div>

            <div>
              <label
                htmlFor="handle"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400"
              >
                Public Handle
              </label>
              <input
                id="handle"
                name="handle"
                type="text"
                maxLength={24}
                defaultValue={initialHandle}
                disabled={isProfilePending}
                placeholder="e.g. cyber_vault"
                className="w-full rounded-lg border border-vault-border bg-vault-elevated px-3.5 py-2 text-sm text-vault-text placeholder-slate-500 outline-none transition-colors focus:border-electric-blue"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isProfilePending}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-electric-blue px-4 py-2 text-sm font-semibold text-vault-bg transition-colors hover:bg-electric-blue/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isProfilePending ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </section>

      {/* Password Update */}
      <section
        aria-labelledby="password-settings-heading"
        className="rounded-xl border border-vault-border bg-vault-surface p-6"
      >
        <div className="mb-4 flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-electric-blue" aria-hidden="true" />
          <h2
            id="password-settings-heading"
            className="text-base font-semibold text-vault-text"
          >
            Update Password
          </h2>
        </div>

        <form action={passwordAction} className="space-y-4">
          <ActionFeedback state={passwordState} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="newPassword"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400"
              >
                New Password
              </label>
              <input
                id="newPassword"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                disabled={isPasswordPending}
                placeholder="At least 8 characters"
                className="w-full rounded-lg border border-vault-border bg-vault-elevated px-3.5 py-2 text-sm text-vault-text placeholder-slate-500 outline-none transition-colors focus:border-electric-blue"
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400"
              >
                Confirm New Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                disabled={isPasswordPending}
                placeholder="Re-enter password"
                className="w-full rounded-lg border border-vault-border bg-vault-elevated px-3.5 py-2 text-sm text-vault-text placeholder-slate-500 outline-none transition-colors focus:border-electric-blue"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPasswordPending}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-vault-border bg-vault-elevated px-4 py-2 text-sm font-semibold text-vault-text transition-colors hover:border-electric-blue/60 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPasswordPending ? "Updating..." : "Change Password"}
          </button>
        </form>
      </section>

      {/* Account Preferences */}
      <section
        aria-labelledby="preferences-settings-heading"
        className="rounded-xl border border-vault-border bg-vault-surface p-6"
      >
        <div className="mb-4 flex items-center gap-2">
          <SlidersHorizontal
            className="h-4 w-4 text-electric-blue"
            aria-hidden="true"
          />
          <h2
            id="preferences-settings-heading"
            className="text-base font-semibold text-vault-text"
          >
            Account Preferences
          </h2>
        </div>

        <form action={prefsAction} className="space-y-4">
          <ActionFeedback state={prefsState} />

          <div className="space-y-3">
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-vault-border bg-vault-elevated p-3.5">
              <input
                type="checkbox"
                name="orderUpdates"
                defaultChecked={initialPreferences.orderUpdates}
                disabled={isPrefsPending}
                className="mt-0.5 h-4 w-4 accent-electric-blue"
              />
              <div>
                <span className="block text-sm font-medium text-vault-text">
                  Order &amp; License Notifications
                </span>
                <span className="block text-xs text-slate-400">
                  Receive receipts and digital key delivery alerts for purchases.
                </span>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-vault-border bg-vault-elevated p-3.5">
              <input
                type="checkbox"
                name="releaseAlerts"
                defaultChecked={initialPreferences.releaseAlerts}
                disabled={isPrefsPending}
                className="mt-0.5 h-4 w-4 accent-electric-blue"
              />
              <div>
                <span className="block text-sm font-medium text-vault-text">
                  Wishlist Discount &amp; Release Alerts
                </span>
                <span className="block text-xs text-slate-400">
                  Get notified when wishlisted titles go on sale or launch.
                </span>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-vault-border bg-vault-elevated p-3.5">
              <input
                type="checkbox"
                name="publicProfile"
                defaultChecked={initialPreferences.publicProfile}
                disabled={isPrefsPending}
                className="mt-0.5 h-4 w-4 accent-electric-blue"
              />
              <div>
                <span className="block text-sm font-medium text-vault-text">
                  Show Handle on Reviews &amp; Community Posts
                </span>
                <span className="block text-xs text-slate-400">
                  Display your public handle instead of an anonymized name in community threads.
                </span>
              </div>
            </label>
          </div>

          <button
            type="submit"
            disabled={isPrefsPending}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-vault-border bg-vault-elevated px-4 py-2 text-sm font-semibold text-vault-text transition-colors hover:border-electric-blue/60 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPrefsPending ? "Saving..." : "Save Preferences"}
          </button>
        </form>
      </section>
    </div>
  );
}
