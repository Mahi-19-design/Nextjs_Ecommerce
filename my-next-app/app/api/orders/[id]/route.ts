import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { handleApiError } from "@/lib/api-response";
import { NotFoundError } from "@/lib/errors";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const order = await getOrderById(id, { id: user.id, role: user.role });

    if (!order) {
      throw new NotFoundError("Order not found.");
    }

    return NextResponse.json({ success: true, order }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
