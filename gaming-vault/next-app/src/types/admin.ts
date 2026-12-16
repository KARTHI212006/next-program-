import type { OrderStatus } from "@/types/commerce";
import type { ReportReason, ReportStatus, CommunityTargetType } from "@/types/community";
import type { SystemRequirements } from "@/types/game";

/** Canonical application role values from `public.user_profiles.role`. */
export type AdminUserRole = "user" | "admin";

/** High-level KPI metrics rendered on `/admin`. */
export interface AdminOverviewStats {
  totalRevenuePaise: number;
  recentRevenue30dPaise: number;
  totalOrders: number;
  paidOrders: number;
  totalUsers: number;
  totalGames: number;
  openReports: number;
}

/**
 * Validated server-side payload for creating or updating a game in `public.games`
 * from the `/admin/games` management console.
 * Prices are accepted in integer INR paise and converted to DB DECIMAL INR at persistence.
 */
export interface AdminGameInput {
  title: string;
  description: string;
  longDescription?: string | null;
  pricePaise: number;
  originalPricePaise?: number;
  discountPercent?: number;
  coverImage: string;
  backgroundImage?: string | null;
  genre: string[];
  developer: string;
  publisher?: string | null;
  releaseDate?: string | null;
  minRequirements?: SystemRequirements | null;
  tags?: string[];
  screenshots?: string[];
}

/** Order row projection for `/admin/orders`. */
export interface AdminOrderSummary {
  id: string;
  userId: string;
  userEmail: string | null;
  userDisplayName: string | null;
  totalAmountPaise: number;
  discountAmountPaise: number;
  couponCode: string | null;
  currency: "INR";
  status: OrderStatus;
  paymentMethod: string | null;
  razorpayOrderId: string | null;
  itemCount: number;
  createdAt: string;
  completedAt: string | null;
}

/** User row projection for `/admin/users`. */
export interface AdminUserSummary {
  id: string;
  email: string | null;
  displayName: string | null;
  handle: string | null;
  role: AdminUserRole;
  orderCount: number;
  libraryCount: number;
  createdAt: string;
}

/** Moderation queue item projection for `/admin/reports`. */
export interface AdminReportSummary {
  id: string;
  reporterId: string;
  reporterEmail: string | null;
  targetType: CommunityTargetType;
  targetId: string;
  reason: ReportReason;
  details: string | null;
  status: ReportStatus;
  reviewedBy: string | null;
  resolutionNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
}
