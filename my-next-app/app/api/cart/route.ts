import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth-helpers";
import { getUserCart, syncUserCart } from "@/lib/services/cart.service";
import { cartSyncPayloadSchema } from "@/lib/validations/cart-review";
import { handleApiError, parseJsonBody } from "@/lib/api-response";

export async function GET() {
  try {
    const user = await requireUser();
    const items = await getUserCart(user.id);
    return NextResponse.json({ success: true, items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await requireUser();
    const rawBody = await parseJsonBody(request);
    const parsed = cartSyncPayloadSchema.parse(rawBody);
    const items = await syncUserCart(user.id, parsed.items, parsed.mode);
    return NextResponse.json({ success: true, items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
