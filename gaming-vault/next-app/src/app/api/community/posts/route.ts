import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserOptional } from "@/lib/auth/server";
import {
  createCommunityPost,
  deleteCommunityPost,
  listCommunityPosts,
  updateCommunityPost,
} from "@/services/communityService";
import type { CommunityPostCategory } from "@/types/community";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page") ?? "1");
  const pageSize = Number(searchParams.get("pageSize") ?? "12");
  const category = searchParams.get("category");
  const search = searchParams.get("q") ?? searchParams.get("search") ?? "";
  const rawGameId = searchParams.get("gameId");
  const gameId = rawGameId ? Number(rawGameId) : null;
  const sort = searchParams.get("sort") === "popular" ? "popular" : "recent";

  const viewer = await getCurrentUserOptional();
  const result = await listCommunityPosts({
    page,
    pageSize,
    category,
    search,
    gameId: gameId && Number.isInteger(gameId) ? gameId : null,
    sort,
    viewerUserId: viewer?.id ?? null,
  });

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUserOptional();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to create a post." },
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
    const post = await createCommunityPost(user.id, {
      title: typeof body.title === "string" ? body.title : "",
      body: typeof body.body === "string" ? body.body : "",
      category:
        typeof body.category === "string"
          ? (body.category as CommunityPostCategory)
          : "discussion",
      gameId:
        body.gameId !== undefined && body.gameId !== null && body.gameId !== ""
          ? Number(body.gameId)
          : null,
      tags: Array.isArray(body.tags) ? (body.tags as string[]) : undefined,
    });
    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create post.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUserOptional();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to update a post." },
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
    const post = await updateCommunityPost(user.id, {
      postId: typeof body.postId === "string" ? body.postId : "",
      title: typeof body.title === "string" ? body.title : undefined,
      body: typeof body.body === "string" ? body.body : undefined,
      category:
        typeof body.category === "string"
          ? (body.category as CommunityPostCategory)
          : undefined,
      tags: Array.isArray(body.tags) ? (body.tags as string[]) : undefined,
    });
    return NextResponse.json({ post });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update post.";
    const status = message.includes("permission") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(request: NextRequest) {
  const user = await getCurrentUserOptional();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to delete a post." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  let postId = searchParams.get("postId") ?? "";

  if (!postId) {
    try {
      const body = (await request.json()) as Record<string, unknown>;
      if (typeof body.postId === "string") {
        postId = body.postId;
      }
    } catch {
      // ignore empty body
    }
  }

  try {
    const deleted = await deleteCommunityPost(user.id, postId);
    if (!deleted) {
      return NextResponse.json(
        { error: "Post not found or you do not own it." },
        { status: 404 }
      );
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete post.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
