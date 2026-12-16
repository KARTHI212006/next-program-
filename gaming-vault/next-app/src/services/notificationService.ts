import { createClient as createSupabaseAdminClient } from "@supabase/supabase-js";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { NotificationItem, NotificationType } from "@/types/community";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface NotificationListResult {
  items: NotificationItem[];
  unreadCount: number;
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  body?: string | null;
  link?: string | null;
  metadata?: Record<string, unknown> | null;
}

interface NotificationRow {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  link: string | null;
  metadata: Record<string, unknown> | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

function mapNotificationRow(row: NotificationRow): NotificationItem {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type,
    title: row.title,
    body: row.body ?? "",
    link: row.link ?? null,
    metadata: row.metadata ?? null,
    isRead: Boolean(row.is_read),
    readAt: row.read_at ?? null,
    createdAt: row.created_at,
  };
}

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

/**
 * Lists paginated notifications for the authenticated user along with unread count.
 */
export async function listUserNotifications(
  userId: string,
  options: { page?: number; pageSize?: number; unreadOnly?: boolean } = {}
): Promise<NotificationListResult> {
  const rawPageSize = Number.isFinite(options.pageSize)
    ? Math.trunc(options.pageSize as number)
    : 20;
  const pageSize = Math.min(50, Math.max(1, rawPageSize || 20));
  const rawPage = Number.isFinite(options.page)
    ? Math.trunc(options.page as number)
    : 1;
  const page = Math.max(1, rawPage || 1);

  if (!hasPublicSupabaseEnv() || !userId) {
    return {
      items: [],
      unreadCount: 0,
      total: 0,
      page: 1,
      pageSize,
      totalPages: 0,
    };
  }

  try {
    const supabase = await createClient();
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let listQuery = supabase
      .from("notifications")
      .select(
        "id, user_id, type, title, body, link, metadata, is_read, read_at, created_at",
        { count: "exact" }
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(from, to);

    if (options.unreadOnly) {
      listQuery = listQuery.eq("is_read", false);
    }

    const [listResult, unreadResult] = await Promise.all([
      listQuery,
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("is_read", false),
    ]);

    if (listResult.error) {
      throw new Error(listResult.error.message);
    }

    const total = listResult.count ?? 0;
    const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);
    const items = ((listResult.data ?? []) as NotificationRow[]).map(
      mapNotificationRow
    );

    return {
      items,
      unreadCount: unreadResult.count ?? 0,
      total,
      page: totalPages === 0 ? 1 : Math.min(page, totalPages),
      pageSize,
      totalPages,
    };
  } catch {
    return {
      items: [],
      unreadCount: 0,
      total: 0,
      page: 1,
      pageSize,
      totalPages: 0,
    };
  }
}

/**
 * Returns the unread notification count for the user.
 */
export async function getUnreadNotificationCount(
  userId: string
): Promise<number> {
  if (!hasPublicSupabaseEnv() || !userId) {
    return 0;
  }

  try {
    const supabase = await createClient();
    const { count, error } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("is_read", false);

    if (error) return 0;
    return count ?? 0;
  } catch {
    return 0;
  }
}

/**
 * Marks either specific notification IDs or all unread notifications as read.
 */
export async function markNotificationsRead(
  userId: string,
  input: { ids?: string[]; markAll?: boolean }
): Promise<{ updatedCount: number }> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }

  const supabase = await createClient();
  const now = new Date().toISOString();

  if (input.markAll) {
    const { data, error } = await supabase
      .from("notifications")
      .update({ is_read: true, read_at: now })
      .eq("user_id", userId)
      .eq("is_read", false)
      .select("id");

    if (error) {
      throw new Error(error.message);
    }
    return { updatedCount: data?.length ?? 0 };
  }

  const validIds = (input.ids ?? []).filter(isValidUuid);
  if (validIds.length === 0) {
    return { updatedCount: 0 };
  }

  const { data, error } = await supabase
    .from("notifications")
    .update({ is_read: true, read_at: now })
    .eq("user_id", userId)
    .in("id", validIds)
    .select("id");

  if (error) {
    throw new Error(error.message);
  }

  return { updatedCount: data?.length ?? 0 };
}

/**
 * Deletes a single notification owned by the user.
 */
export async function deleteNotification(
  userId: string,
  notificationId: string
): Promise<boolean> {
  if (!hasPublicSupabaseEnv() || !isValidUuid(notificationId)) {
    return false;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notifications")
    .delete()
    .eq("id", notificationId)
    .eq("user_id", userId)
    .select("id");

  if (error) {
    throw new Error(error.message);
  }

  return (data?.length ?? 0) > 0;
}

/**
 * Server-only helper to insert a notification using the service-role key.
 * Fails silently if service-role credentials are unavailable so primary actions never break.
 */
export async function createNotificationSafe(
  input: CreateNotificationInput
): Promise<void> {
  if (typeof window !== "undefined") {
    return;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey || !isValidUuid(input.userId)) {
    return;
  }

  try {
    const admin = createSupabaseAdminClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    await admin.from("notifications").insert({
      user_id: input.userId,
      type: input.type,
      title: input.title.slice(0, 160),
      body: input.body ? input.body.slice(0, 500) : null,
      link: input.link ?? null,
      metadata: input.metadata ?? {},
    });
  } catch {
    // Non-critical notification dispatch should never fail the caller.
  }
}
