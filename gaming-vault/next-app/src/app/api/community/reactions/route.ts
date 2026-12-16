import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserOptional } from "@/lib/auth/server";
import { toggleCommunityReaction } from "@/services/communityService";
import type {
  CommunityReactionType,
  CommunityTargetType,
} from "@/types/community";

export async function POST(request: NextRequest) {
  const user = await getCurrentUserOptional();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to react to content." },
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
    const result = await toggleCommunityReaction(user.id, {
      targetType: body.targetType as CommunityTargetType,
      targetId: typeof body.targetId === "string" ? body.targetId : "",
      reactionType:
        typeof body.reactionType === "string"
          ? (body.reactionType as CommunityReactionType)
          : undefined,
    });
    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to toggle reaction.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
