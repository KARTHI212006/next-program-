import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserOptional } from "@/lib/auth/server";
import {
  deleteNotification,
  listUserNotifications,
  markNotificationsRead,
} from "@/services/notificationService";

export async function GET(request: NextRequest) {
  const user = await getCurrentUserOptional();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page") ?? "1");
  const pageSize = Number(searchParams.get("pageSize") ?? "20");
  const unreadOnly = searchParams.get("unreadOnly") === "true";

  const result = await listUserNotifications(user.id, {
    page,
    pageSize,
    unreadOnly,
  });

  return NextResponse.json(result);
}

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUserOptional();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const result = await markNotificationsRead(user.id, {
      ids: Array.isArray(body.ids)
        ? body.ids.filter((id): id is string => typeof id === "string")
        : undefined,
      markAll: Boolean(body.markAll),
    });
    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update notifications.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const user = await getCurrentUserOptional();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") ?? "";
  try {
    const deleted = await deleteNotification(user.id, id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Notification not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete notification.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
