import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserOptional } from "@/lib/auth/server";
import {
  deleteGameReview,
  listGameReviews,
  type ReviewSortOption,
  updateGameReview,
  upsertGameReview,
} from "@/services/reviewService";

const VALID_SORTS = new Set<ReviewSortOption>([
  "recent",
  "helpful",
  "rating-desc",
  "rating-asc",
]);

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawGameId = searchParams.get("gameId");
  const gameId = rawGameId ? Number(rawGameId) : NaN;

  if (!Number.isInteger(gameId) || gameId <= 0) {
    return NextResponse.json(
      { error: "A valid positive integer gameId query parameter is required." },
      { status: 400 }
    );
  }

  const page = Number(searchParams.get("page") ?? "1");
  const pageSize = Number(searchParams.get("pageSize") ?? "10");
  const rawSort = searchParams.get("sort") as ReviewSortOption | null;
  const sort = rawSort && VALID_SORTS.has(rawSort) ? rawSort : "recent";

  const viewer = await getCurrentUserOptional();
  const result = await listGameReviews(gameId, {
    page,
    pageSize,
    sort,
    viewerUserId: viewer?.id ?? null,
  });

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUserOptional();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to submit a review." },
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
    const review = await upsertGameReview(user.id, {
      gameId: Number(body.gameId),
      rating: Number(body.rating),
      title: typeof body.title === "string" ? body.title : null,
      body: typeof body.body === "string" ? body.body : "",
    });
    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save review.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUserOptional();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to update a review." },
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
    const review = await updateGameReview(user.id, {
      reviewId: typeof body.reviewId === "string" ? body.reviewId : "",
      rating: body.rating !== undefined ? Number(body.rating) : undefined,
      title:
        body.title === null
          ? null
          : typeof body.title === "string"
            ? body.title
            : undefined,
      body: typeof body.body === "string" ? body.body : undefined,
    });
    return NextResponse.json({ review });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update review.";
    const status = message.includes("permission") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(request: NextRequest) {
  const user = await getCurrentUserOptional();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to delete a review." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  let reviewId = searchParams.get("reviewId") ?? "";

  if (!reviewId) {
    try {
      const body = (await request.json()) as Record<string, unknown>;
      if (typeof body.reviewId === "string") {
        reviewId = body.reviewId;
      }
    } catch {
      // ignore empty body
    }
  }

  try {
    const deleted = await deleteGameReview(user.id, reviewId);
    if (!deleted) {
      return NextResponse.json(
        { error: "Review not found or you do not own it." },
        { status: 404 }
      );
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete review.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
