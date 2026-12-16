import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { requireAdminUser } from "@/lib/auth/admin";
import { hasPublicSupabaseEnv } from "@/lib/env";
import {
  getAdminOverviewStats,
  listAdminGames,
  listAdminOrders,
  listAdminReports,
  listAdminReviews,
  listAdminUsers,
} from "@/services/adminService";

export const metadata: Metadata = {
  title: "Admin Console | GameVault 2.0",
  description:
    "GameVault 2.0 administration console for catalog, orders, users, and moderation.",
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await requireAdminUser("/admin");

  const [stats, gamesResult, orders, users, reports, reviews] =
    await Promise.all([
      getAdminOverviewStats(),
      listAdminGames({ includeArchived: true }),
      listAdminOrders({ limit: 50 }),
      listAdminUsers({ limit: 50 }),
      listAdminReports({ limit: 50 }),
      listAdminReviews({ limit: 50 }),
    ]);

  return (
    <AdminDashboard
      currentAdminId={admin.id}
      currentAdminEmail={admin.email}
      currentAdminName={admin.displayName}
      supabaseConfigured={hasPublicSupabaseEnv()}
      stats={stats}
      games={gamesResult.games}
      gamesSource={gamesResult.source}
      orders={orders}
      users={users}
      reports={reports}
      reviews={reviews}
    />
  );
}
