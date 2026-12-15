import type { ReactNode } from "react";
import Link from "next/link";
import { Gamepad2, ShieldCheck } from "lucide-react";

interface AppShellProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { label: "Store", href: "#store-preview" },
  { label: "Library", href: "#architecture" },
  { label: "Security", href: "#architecture" },
] as const;

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-vault-bg text-slate-100">
      <header className="sticky top-0 z-40 border-b border-vault-border bg-vault-bg/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-electric-blue/40 bg-electric-blue/10 text-electric-blue">
              <Gamepad2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              GameVault <span className="text-electric-blue">2.0</span>
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-slate-300 md:flex"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="transition-colors hover:text-electric-blue"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-electric-blue/30 bg-electric-blue/10 px-3 py-1 text-xs font-medium text-electric-blue">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Sprint 1 Foundation
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-vault-border bg-vault-surface/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <p>GameVault 2.0 — Next.js App Router Foundation</p>
          <p>All catalog prices normalized to INR paise.</p>
        </div>
      </footer>
    </div>
  );
}
