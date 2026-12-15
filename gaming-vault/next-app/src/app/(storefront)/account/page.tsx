import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Heart, LogOut, Mail, ShieldCheck, User } from "lucide-react";
import { logoutAction } from "@/app/(auth)/actions";
import { requireAuthenticatedUser } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Account | GameVault 2.0",
  description: "Manage your GameVault account, wishlist, and session.",
};

export default async function AccountPage() {
  const user = await requireAuthenticatedUser("/account");

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-vault-border pb-6">
        <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-electric-blue">
          <User className="h-4 w-4" aria-hidden="true" />
          <span>Member Profile</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-vault-text sm:text-4xl">
          Your Account
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          View your account details and jump back into your collection.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Account Details Card */}
        <section
          aria-labelledby="account-details-heading"
          className="rounded-xl border border-vault-border bg-vault-surface p-6 md:col-span-2"
        >
          <h2
            id="account-details-heading"
            className="text-base font-semibold text-vault-text"
          >
            Account Details
          </h2>

          <dl className="mt-5 space-y-4">
            <div className="rounded-lg border border-vault-border bg-vault-elevated p-4">
              <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                <Mail className="h-3.5 w-3.5 text-electric-blue" aria-hidden="true" />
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

          <div className="mt-6 border-t border-vault-border pt-5">
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-crimson/50 bg-crimson/15 px-4 py-2.5 text-sm font-semibold text-vault-text transition-colors duration-150 hover:bg-crimson/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
              >
                <LogOut className="h-4 w-4 text-crimson" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </section>

        {/* Quick Links Card */}
        <aside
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
            Access your saved games or discover new releases.
          </p>

          <nav aria-label="Account quick links" className="mt-2 flex flex-col gap-2.5">
            <Link
              href="/wishlist"
              className="inline-flex items-center gap-2.5 rounded-lg border border-vault-border bg-vault-elevated px-4 py-3 text-sm font-medium text-vault-text transition-colors duration-150 hover:border-electric-blue/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
            >
              <Heart className="h-4 w-4 text-crimson" aria-hidden="true" />
              <span>View Wishlist</span>
            </Link>

            <Link
              href="/explore"
              className="inline-flex items-center gap-2.5 rounded-lg border border-vault-border bg-vault-elevated px-4 py-3 text-sm font-medium text-vault-text transition-colors duration-150 hover:border-electric-blue/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
            >
              <Compass
                className="h-4 w-4 text-electric-blue"
                aria-hidden="true"
              />
              <span>Explore Catalog</span>
            </Link>
          </nav>
        </aside>
      </div>
    </div>
  );
}
