import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-helpers";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    await requireAdmin();
    const stats = await getAdminDashboardStats();
    return NextResponse.json({ success: true, stats }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
