import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth-helpers";
import { listAdminOrders, listUserOrders } from "@/lib/services/order.service";
import { handleApiError } from "@/lib/api-response";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(request.url);

    if (user.role === "ADMIN") {
      const status = searchParams.get("status") ?? "ALL";
      const search = searchParams.get("search") ?? "";
      const page = Number(searchParams.get("page") ?? "1") || 1;
      const result = await listAdminOrders({ status, search, page });
      return NextResponse.json({ success: true, ...result }, { status: 200 });
    }

    const statusGroup = searchParams.get("status") ?? undefined;
    const items = await listUserOrders(user.id, statusGroup);
    return NextResponse.json({ success: true, items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
