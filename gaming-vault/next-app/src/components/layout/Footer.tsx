import Link from "next/link";
import { Gamepad2 } from "lucide-react";

const STORE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore Games", href: "/explore" },
  { label: "Community", href: "/community" },
  { label: "AI Assistant", href: "/assistant" },
  { label: "Free to Play", href: "/explore?price=free" },
  { label: "On Sale", href: "/explore?price=discounted" },
] as const;

const ACCOUNT_LINKS = [
  { label: "Library", href: "/library" },
  { label: "Wishlist", href: "/wishlist" },
  { label: "Notifications", href: "/notifications" },
  { label: "Account", href: "/account" },
  { label: "Sign In", href: "/login" },
  { label: "Create Account", href: "/register" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-vault-border bg-vault-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-lg text-lg font-bold tracking-tight text-vault-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-blue"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-electric-blue/40 bg-electric-blue/10 text-electric-blue">
                <Gamepad2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                GameVault <span className="text-electric-blue">2.0</span>
              </span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              A curated PC game discovery storefront with INR-normalized catalog
              pricing, verified wishlist management, and direct links to
              official digital stores.
            </p>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              All game titles, cover artwork, screenshots, and trademarks belong
              to their respective developers and publishers. GameVault does not
              host or distribute third-party game binaries; store links direct
              you to official third-party platforms (Steam, Epic Games, GOG).
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Discover
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {STORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="rounded-sm text-slate-400 transition-colors hover:text-electric-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Vault Account
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {ACCOUNT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="rounded-sm text-slate-400 transition-colors hover:text-electric-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-vault-border pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>GameVault 2.0 &mdash; Digital PC Game Discovery Catalog</p>
          <p>Catalog prices displayed in INR (&#8377;).</p>
        </div>
      </div>
    </footer>
  );
}
