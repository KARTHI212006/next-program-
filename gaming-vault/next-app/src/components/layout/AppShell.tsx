import type { ReactNode } from "react";
import { getAdminUserOptional } from "@/lib/auth/admin";
import { getCurrentUserOptional } from "@/lib/auth/server";
import { getUnreadNotificationCount } from "@/services/notificationService";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

interface AppShellProps {
  children: ReactNode;
}

export async function AppShell({ children }: AppShellProps) {
  const user = await getCurrentUserOptional();

  const [unreadCount, adminUser] = user
    ? await Promise.all([
        getUnreadNotificationCount(user.id).catch(() => 0),
        getAdminUserOptional().catch(() => null),
      ])
    : [0, null];

  return (
    <div className="min-h-screen flex flex-col bg-vault-bg text-vault-text">
      <Navbar
        user={user}
        unreadCount={unreadCount}
        isAdmin={Boolean(adminUser)}
      />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
