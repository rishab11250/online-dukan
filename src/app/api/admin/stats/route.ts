import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-utils";
import { getAdminDashboardStats } from "@/lib/services/stats.service";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    const stats = await getAdminDashboardStats();
    return NextResponse.json({ success: true, data: stats }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
