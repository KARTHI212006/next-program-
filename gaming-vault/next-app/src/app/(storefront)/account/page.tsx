import type { Metadata } from "next";
import Link from "next/link";
import {
  Compass,
  Heart,
  Library,
  LogOut,
  Mail,
  ShieldAlert,
  ShieldCheck,
  User,
} from "lucide-react";
import { logoutAction } from "@/app/(auth)/actions";
import {
  AccountSettingsPanels,
  type AccountPreferences,
} from "@/components/account/AccountSettingsPanels";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Account | GameVault 2.0",
  description: "Manage your GameVault account, profile, security, and preferences.",
};

function parsePreferences(raw: unknown): AccountPreferences {
  if (!raw || typeof raw !== "object") {
    return {
      orderUpdates: true,
      releaseAlerts: true,
      publicProfile: true,
    };
  }
  const prefs = raw as Record<string, unknown>;
  return {
    orderUpdates:
      typeof prefs.orderUpdates === "boolean" ? prefs.orderUpdates : true,
    releaseAlerts:
      typeof prefs.releaseAlerts === "boolean" ? prefs.releaseAlerts : true,
    publicProfile:
      typeof prefs.publicProfile === "boolean" ? prefs.publicProfile : true,
  };
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const user = await requireAuthenticatedUser("/account");
  const params = await searchParams;

  const supabase = await createClient();
  const [
    { data: profile },
    {
      data: { user: authUser },
    },
  ] = await Promise.all([
    supabase
      .from("user_profiles")
      .select("display_name, role")
      .eq("id", user.id)
      .maybeSingle(),
    supabase.auth.getUser(),
  ]);

  const metadataObj = (authUser?.user_metadata ?? {}) as Record<string, unknown>;
  const initialDisplayName =
    profile?.display_name ??
    (typeof metadataObj.display_name === "string"
      ? metadataObj.display_name
      : user.email?.split("@")[0] ?? "Vault Member");
  const initialHandle =
    typeof metadataObj.handle === "string" ? metadataObj.handle : "";
  const initialPreferences = parsePreferences(metadataObj.preferences);
  const isAdmin = profile?.role === "admin";

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-vault-border pb-6">
        <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-electric-blue">
          <User className="h-4 w-4" aria-hidden="true" />
          <span>Member Profile</span>
          {isAdmin ? (
            <span className="rounded-full border border-electric-blue/40 bg-electric-blue/15 px-2 py-0.5 text-[10px] font-bold text-electric-blue">
              Admin
            </span>
          ) : null}
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-vault-text sm:text-4xl">
          Your Account
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your profile, security settings, and notification preferences.
        </p>
      </header>

      {params.error === "forbidden" ? (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-crimson/40 bg-crimson/10 px-4 py-3 text-sm text-red-200"
        >
          You do not have administrator permissions to access that area.
        </div>
      ) : null}

      {params.message === "password_updated" ? (
        <div
          role="status"
          className="mb-6 rounded-xl border border-electric-blue/40 bg-electric-blue/10 px-4 py-3 text-sm text-blue-200"
        >
          Your password has been updated successfully.
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Account Summary */}
          <section
            aria-labelledby="account-details-heading"
            className="rounded-xl border border-vault-border bg-vault-surface p-6"
          >
            <h2
              id="account-details-heading"
              className="text-base font-semibold text-vault-text"
            >
              Account Identity
            </h2>

            <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-vault-border bg-vault-elevated p-4">
                <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                  <Mail
                    className="h-3.5 w-3.5 text-electric-blue"
                    aria-hidden="true"
                  />
                  <span>Email Address</span>
                </dt>
                <dd className="mt-1.5 break-all text-sm font-medium text-vault-text">
                  {user.email ?? "Unavailable"}
                </dd>
              </div>

              <div className="rounded-lg border border-vault-border bg-vault-elevated p-4">
                <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-electric-blue"
                    aria-hidden="true"
                  />
                  <span>User ID</span>
                </dt>
                <dd className="mt-1.5 break-all font-mono text-xs text-slate-300">
                  {user.id}
                </dd>
              </div>
            </dl>
          </section>

          <AccountSettingsPanels
            initialDisplayName={initialDisplayName}
            initialHandle={initialHandle}
            initialPreferences={initialPreferences}
          />
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <div
            aria-labelledby="quick-links-heading"
            className="flex flex-col gap-3 rounded-xl border border-vault-border bg-vault-surface p-6"
          >
            <h2
              id="quick-links-heading"
              className="text-base font-semibold text-vault-text"
            >
              Quick Links
            </h2>
            <p className="text-xs text-slate-400">
              Jump to your library, wishlist, or discover new releases.
            </p>

            <nav
              aria-label="Account quick links"
              className="mt-2 flex flex-col gap-2.5"
            >
              <Link
                href="/library"
                className="inline-flex items-center gap-2.5 rounded-lg border border-vault-border bg-vault-elevated px-4 py-3 text-sm font-medium text-vault-text transition-colors duration-150 hover:border-electric-blue/60"
              >
                <Library
                  className="h-4 w-4 text-electric-blue"
                  aria-hidden="true"
                />
                <span>My Library</span>
              </Link>

              <Link
                href="/wishlist"
                className="inline-flex items-center gap-2.5 rounded-lg border border-vault-border bg-vault-elevated px-4 py-3 text-sm font-medium text-vault-text transition-colors duration-150 hover:border-electric-blue/60"
              >
                <Heart className="h-4 w-4 text-crimson" aria-hidden="true" />
                <span>View Wishlist</span>
              </Link>

              <Link
                href="/explore"
                className="inline-flex items-center gap-2.5 rounded-lg border border-vault-border bg-vault-elevated px-4 py-3 text-sm font-medium text-vault-text transition-colors duration-150 hover:border-electric-blue/60"
              >
                <Compass
                  className="h-4 w-4 text-electric-blue"
                  aria-hidden="true"
                />
                <span>Explore Catalog</span>
              </Link>

              {isAdmin ? (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2.5 rounded-lg border border-electric-blue/40 bg-electric-blue/10 px-4 py-3 text-sm font-semibold text-electric-blue transition-colors duration-150 hover:bg-electric-blue/20"
                >
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  <span>Admin Console</span>
                </Link>
              ) : null}
            </nav>

            <div className="mt-4 border-t border-vault-border pt-4">
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-crimson/50 bg-crimson/15 px-4 py-2.5 text-sm font-semibold text-vault-text transition-colors duration-150 hover:bg-crimson/25"
                >
                  <LogOut className="h-4 w-4 text-crimson" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </form>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
