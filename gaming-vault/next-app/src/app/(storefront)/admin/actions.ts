"use server";

import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/auth/admin";
import {
  createAdminGame,
  deleteAdminGame,
  deleteAdminReview,
  moderateContentReport,
  setAdminGameArchived,
  setReviewHidden,
  updateAdminGame,
  updateAdminOrderStatus,
  updateAdminUserRole,
} from "@/services/adminService";
import type { AdminGameInput, AdminUserRole } from "@/types/admin";
import type { OrderStatus } from "@/types/commerce";
import type { ReportStatus } from "@/types/community";

export interface AdminActionResult {
  ok: boolean;
  message?: string;
  error?: string;
}

function parseCommaList(raw: FormDataEntryValue | null): string[] {
  if (!raw) return [];
  return String(raw)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseGameFormData(formData: FormData): AdminGameInput {
  const priceRupees = Number(formData.get("priceInr") ?? 0);
  const originalRupeesRaw = formData.get("originalPriceInr");
  const originalRupees =
    originalRupeesRaw && String(originalRupeesRaw).trim() !== ""
      ? Number(originalRupeesRaw)
      : priceRupees;
  const discountPercent = Number(formData.get("discountPercent") ?? 0);

  if (!Number.isFinite(priceRupees) || priceRupees < 0) {
    throw new Error("Price (INR) must be a valid non-negative number.");
  }

  return {
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    longDescription: String(formData.get("longDescription") ?? "").trim() || null,
    pricePaise: Math.round(priceRupees * 100),
    originalPricePaise: Number.isFinite(originalRupees)
      ? Math.round(originalRupees * 100)
      : Math.round(priceRupees * 100),
    discountPercent: Number.isFinite(discountPercent)
      ? Math.round(discountPercent)
      : 0,
    coverImage: String(formData.get("coverImage") ?? ""),
    backgroundImage: String(formData.get("backgroundImage") ?? "").trim() || null,
    genre: parseCommaList(formData.get("genre")),
    developer: String(formData.get("developer") ?? ""),
    publisher: String(formData.get("publisher") ?? "").trim() || null,
    releaseDate: String(formData.get("releaseDate") ?? "").trim() || null,
    tags: parseCommaList(formData.get("tags")),
    screenshots: parseCommaList(formData.get("screenshots")),
  };
}

export async function createGameAction(
  formData: FormData
): Promise<AdminActionResult> {
  await requireAdminUser("/admin");

  try {
    const input = parseGameFormData(formData);
    const { gameId } = await createAdminGame(input);
    revalidatePath("/admin");
    revalidatePath("/explore");
    revalidatePath("/");
    return { ok: true, message: `Game #${gameId} created successfully.` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to create game.",
    };
  }
}

export async function updateGameAction(
  formData: FormData
): Promise<AdminActionResult> {
  await requireAdminUser("/admin");

  try {
    const gameId = Number(formData.get("gameId"));
    const input = parseGameFormData(formData);
    await updateAdminGame(gameId, input);
    revalidatePath("/admin");
    revalidatePath("/explore");
    revalidatePath(`/games/${gameId}`);
    return { ok: true, message: `Game #${gameId} updated.` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update game.",
    };
  }
}

export async function toggleArchiveGameAction(
  gameId: number,
  archived: boolean
): Promise<AdminActionResult> {
  await requireAdminUser("/admin");

  try {
    await setAdminGameArchived(gameId, archived);
    revalidatePath("/admin");
    revalidatePath("/explore");
    return {
      ok: true,
      message: archived
        ? `Game #${gameId} archived.`
        : `Game #${gameId} restored from archive.`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update archive state.",
    };
  }
}

export async function deleteGameAction(
  gameId: number
): Promise<AdminActionResult> {
  await requireAdminUser("/admin");

  try {
    await deleteAdminGame(gameId);
    revalidatePath("/admin");
    revalidatePath("/explore");
    return { ok: true, message: `Game #${gameId} permanently deleted.` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete game.",
    };
  }
}

export async function updateOrderStatusAction(
  orderId: string,
  status: OrderStatus
): Promise<AdminActionResult> {
  await requireAdminUser("/admin");

  try {
    await updateAdminOrderStatus(orderId, status);
    revalidatePath("/admin");
    return { ok: true, message: `Order updated to "${status}".` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update order status.",
    };
  }
}

export async function updateUserRoleAction(
  targetUserId: string,
  role: AdminUserRole
): Promise<AdminActionResult> {
  const admin = await requireAdminUser("/admin");

  try {
    await updateAdminUserRole(targetUserId, role, admin.id);
    revalidatePath("/admin");
    return { ok: true, message: `User role updated to "${role}".` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update user role.",
    };
  }
}

export async function resolveReportAction(input: {
  reportId: string;
  status: ReportStatus;
  resolutionNote?: string;
  hideTarget?: boolean;
}): Promise<AdminActionResult> {
  const admin = await requireAdminUser("/admin");

  try {
    await moderateContentReport({
      ...input,
      adminUserId: admin.id,
    });
    revalidatePath("/admin");
    revalidatePath("/community");
    return { ok: true, message: `Report marked as "${input.status}".` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to moderate report.",
    };
  }
}

export async function toggleReviewVisibilityAction(
  reviewId: string,
  isHidden: boolean
): Promise<AdminActionResult> {
  await requireAdminUser("/admin");

  try {
    await setReviewHidden(reviewId, isHidden);
    revalidatePath("/admin");
    return {
      ok: true,
      message: isHidden ? "Review hidden from public." : "Review restored.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update review.",
    };
  }
}

export async function deleteReviewAction(
  reviewId: string
): Promise<AdminActionResult> {
  await requireAdminUser("/admin");

  try {
    await deleteAdminReview(reviewId);
    revalidatePath("/admin");
    return { ok: true, message: "Review deleted." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete review.",
    };
  }
}
