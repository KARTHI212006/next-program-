import type { Metadata } from "next";
import { NotificationsPanel } from "@/components/notifications/NotificationsPanel";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { listUserNotifications } from "@/services/notificationService";

export const metadata: Metadata = {
  title: "Notifications | GameVault 2.0",
  description:
    "View your order updates, library grants, comment replies, and community activity.",
};

export default async function NotificationsPage() {
  const user = await requireAuthenticatedUser("/notifications");
  const initialData = await listUserNotifications(user.id, {
    page: 1,
    pageSize: 20,
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2 border-b border-[#262936] pb-6">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#547cff]">
          Activity Center
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-[#f5f5f5] sm:text-4xl">
          Notifications
        </h1>
        <p className="text-sm text-zinc-400">
          Stay up to date with your purchases, library grants, replies, and
          community reactions.
        </p>
      </div>

      <NotificationsPanel initialData={initialData} />
    </div>
  );
}
