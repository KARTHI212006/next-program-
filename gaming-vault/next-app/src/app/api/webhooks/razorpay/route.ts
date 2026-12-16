import { NextResponse } from "next/server";
import { CommerceError, processRazorpayWebhook } from "@/services/commerceService";

export async function POST(request: Request) {
  const signatureHeader = request.headers.get("x-razorpay-signature")?.trim();
  if (!signatureHeader) {
    return NextResponse.json(
      {
        error: "Missing x-razorpay-signature header.",
        code: "MISSING_SIGNATURE",
      },
      { status: 400 }
    );
  }

  const eventIdHeader = request.headers.get("x-razorpay-event-id");
  const rawBody = await request.text();

  if (!rawBody) {
    return NextResponse.json(
      { error: "Empty webhook payload.", code: "EMPTY_BODY" },
      { status: 400 }
    );
  }

  try {
    const result = await processRazorpayWebhook({
      rawBody,
      signatureHeader,
      eventIdHeader,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (err instanceof CommerceError) {
      return NextResponse.json(
        {
          error: err.message,
          code: err.code,
        },
        { status: err.status }
      );
    }

    return NextResponse.json(
      {
        error: "Webhook processing failed.",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}
