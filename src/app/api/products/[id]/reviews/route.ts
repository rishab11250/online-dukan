import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-utils";
import { getProductReviews } from "@/lib/services/review.service";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const reviews = await getProductReviews(id);
    return NextResponse.json({ success: true, data: reviews }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
