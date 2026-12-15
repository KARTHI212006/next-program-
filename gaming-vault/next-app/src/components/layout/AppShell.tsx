import type { ReactNode } from "react";
import { getCurrentUserOptional } from "@/lib/auth/server";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

interface AppShellProps {
  children: ReactNode;
}

export async function AppShell({ children }: AppShellProps) {
  const user = await getCurrentUserOptional();

  return (
    <div className="min-h-screen flex flex-col bg-vault-bg text-vault-text">
      <Navbar user={user} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
