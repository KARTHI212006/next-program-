import { NextResponse } from "next/server";
import { getCurrentUserOptional } from "@/lib/auth/server";
import { CommerceError, verifyCheckoutPayment } from "@/services/commerceService";
import type { VerifyCheckoutPaymentRequest } from "@/types/commerce";

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export async function POST(request: Request) {
  const user = await getCurrentUserOptional();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required.", code: "UNAUTHORIZED" },
      { status: 401 }
    );
  }

  let body: Partial<VerifyCheckoutPaymentRequest>;
  try {
    body = (await request.json()) as Partial<VerifyCheckoutPaymentRequest>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body.", code: "INVALID_JSON" },
      { status: 400 }
    );
  }

  if (
    !isNonEmptyString(body.internalOrderId) ||
    !isNonEmptyString(body.razorpay_order_id) ||
    !isNonEmptyString(body.razorpay_payment_id) ||
    !isNonEmptyString(body.razorpay_signature)
  ) {
    return NextResponse.json(
      {
        error:
          "Missing required payment verification fields (internalOrderId, razorpay_order_id, razorpay_payment_id, razorpay_signature).",
        code: "INVALID_PAYLOAD",
      },
      { status: 400 }
    );
  }

  try {
    const result = await verifyCheckoutPayment({
      userId: user.id,
      input: {
        internalOrderId: body.internalOrderId.trim(),
        razorpay_order_id: body.razorpay_order_id.trim(),
        razorpay_payment_id: body.razorpay_payment_id.trim(),
        razorpay_signature: body.razorpay_signature.trim(),
      },
    });

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof CommerceError) {
      return NextResponse.json(
        {
          error: err.message,
          code: err.code,
          ...(err.details ? { details: err.details } : {}),
        },
        { status: err.status }
      );
    }

    return NextResponse.json(
      {
        error: "Unable to verify payment.",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}
