import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserOptional } from "@/lib/auth/server";
import { submitContentReport } from "@/services/communityService";
import type { CommunityTargetType, ReportReason } from "@/types/community";

export async function POST(request: NextRequest) {
  const user = await getCurrentUserOptional();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to submit a report." },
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
    const report = await submitContentReport(user.id, {
      targetType: body.targetType as CommunityTargetType,
      targetId: typeof body.targetId === "string" ? body.targetId : "",
      reason: body.reason as ReportReason,
      details: typeof body.details === "string" ? body.details : undefined,
    });
    return NextResponse.json({ report }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to submit report.";
    const status = message.includes("already reported") ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
