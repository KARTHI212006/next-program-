import type { ReactNode } from "react";
import Link from "next/link";
import { Gamepad2 } from "lucide-react";

export default function AuthLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="min-h-screen flex flex-col bg-vault-bg text-vault-text">
      <header className="border-b border-vault-border bg-vault-surface/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-vault-text transition-colors hover:text-electric-blue"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-electric-blue/40 bg-electric-blue/10 text-electric-blue">
              <Gamepad2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              GameVault <span className="text-electric-blue">2.0</span>
            </span>
          </Link>

          <Link
            href="/explore"
            className="text-sm font-medium text-slate-300 transition-colors hover:text-electric-blue"
          >
            Browse Store
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
