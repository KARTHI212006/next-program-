import { NextResponse } from "next/server";
import { getCurrentUserOptional } from "@/lib/auth/server";
import {
  CommerceError,
  createCheckoutOrder,
  quoteCheckout,
} from "@/services/commerceService";
import type { CreateCheckoutOrderRequest } from "@/types/commerce";

interface CreateOrderBody extends Partial<CreateCheckoutOrderRequest> {
  quoteOnly?: boolean;
}

export async function POST(request: Request) {
  const user = await getCurrentUserOptional();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to checkout.", code: "UNAUTHORIZED" },
      { status: 401 }
    );
  }

  let body: CreateOrderBody;
  try {
    body = (await request.json()) as CreateOrderBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body.", code: "INVALID_JSON" },
      { status: 400 }
    );
  }

  const gameIds = Array.isArray(body.gameIds) ? body.gameIds : [];
  const couponCode =
    typeof body.couponCode === "string" ? body.couponCode : undefined;

  try {
    if (body.quoteOnly) {
      const quote = await quoteCheckout({
        userId: user.id,
        gameIds,
        couponCode,
      });

      return NextResponse.json({
        quoteOnly: true,
        subtotalAmountPaise: quote.subtotalAmountPaise,
        discountAmountPaise: quote.discountAmountPaise,
        totalAmountPaise: quote.totalAmountPaise,
        ownedGameIds: quote.ownedGameIds,
        coupon: quote.coupon,
        couponError: quote.couponError,
      });
    }

    const result = await createCheckoutOrder({
      userId: user.id,
      userEmail: user.email,
      gameIds,
      couponCode,
    });

    if (result.mode === "free_claimed") {
      return NextResponse.json({
        freeClaimed: true,
        internalOrderId: result.internalOrderId,
        grantedGameIds: result.grantedGameIds,
      });
    }

    return NextResponse.json(result.payload);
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
        error: "Unable to initialize checkout order.",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}
