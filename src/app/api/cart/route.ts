import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-helpers";
import { parseJsonBody, handleApiError } from "@/lib/api-utils";
import { cartSyncSchema } from "@/lib/validations/order.schema";
import { getUserCart, mergeUserCart, replaceUserCart } from "@/lib/services/cart.service";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const items = await getUserCart(user.id);
    return NextResponse.json({ success: true, data: items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await parseJsonBody(request);
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get("mode") === "merge" ? "merge" : "replace";
    const parsed = cartSyncSchema.parse(body);

    const items =
      mode === "merge"
        ? await mergeUserCart(user.id, parsed.items)
        : await replaceUserCart(user.id, parsed.items);

    return NextResponse.json({ success: true, data: items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
