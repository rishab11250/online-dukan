import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-utils";
import { listAdminOrders, listUserOrders } from "@/lib/services/order.service";

export async function GET(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    if (user.role === "ADMIN" && searchParams.get("scope") !== "own") {
      const page = Number.parseInt(searchParams.get("page") ?? "1", 10) || 1;
      const limit = Number.parseInt(searchParams.get("limit") ?? "15", 10) || 15;
      const result = await listAdminOrders({
        status: searchParams.get("status") ?? undefined,
        search: searchParams.get("search") ?? undefined,
        page,
        limit,
      });
      return NextResponse.json({ success: true, ...result }, { status: 200 });
    }

    const orders = await listUserOrders(user.id, searchParams.get("status") ?? undefined);
    return NextResponse.json({ success: true, data: orders }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
