import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserOptional } from "@/lib/auth/server";
import {
  createPostComment,
  deletePostComment,
  listPostComments,
} from "@/services/communityService";
import { isValidUuid } from "@/services/notificationService";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const postId = searchParams.get("postId") ?? "";
  if (!isValidUuid(postId)) {
    return NextResponse.json(
      { error: "A valid postId query parameter is required." },
      { status: 400 }
    );
  }

  const page = Number(searchParams.get("page") ?? "1");
  const pageSize = Number(searchParams.get("pageSize") ?? "50");
  const result = await listPostComments(postId, { page, pageSize });
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUserOptional();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to post a comment." },
      { status: 401 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parentCommentId =
    typeof body.parentCommentId === "string"
      ? body.parentCommentId
      : typeof body.parent_comment_id === "string"
        ? body.parent_comment_id
        : null;

  try {
    const comment = await createPostComment(user.id, {
      postId: typeof body.postId === "string" ? body.postId : "",
      body: typeof body.body === "string" ? body.body : "",
      parentCommentId,
    });
    return NextResponse.json({ comment }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create comment.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const user = await getCurrentUserOptional();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to delete a comment." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  let commentId = searchParams.get("commentId") ?? "";

  if (!commentId) {
    try {
      const body = (await request.json()) as Record<string, unknown>;
      if (typeof body.commentId === "string") {
        commentId = body.commentId;
      }
    } catch {
      // ignore empty body
    }
  }

  try {
    const deleted = await deletePostComment(user.id, commentId);
    if (!deleted) {
      return NextResponse.json(
        { error: "Comment not found or you do not own it." },
        { status: 404 }
      );
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete comment.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
