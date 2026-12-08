"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth-helpers";
import { reviewSchema } from "@/lib/validations/review.schema";
import { deleteReview, upsertReview } from "@/lib/services/review.service";
import { ServiceError } from "@/lib/services/errors";
import type { ActionResult } from "@/types/products";

export async function submitReviewAction(
  productId: string,
  _prevState: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Please log in to submit a review." };
  }

  const raw = {
    rating: formData.get("rating"),
    comment: String(formData.get("comment") ?? ""),
  };

  const parsed = reviewSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the review errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await upsertReview(user.id, productId, parsed.data);
    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");
    return { success: true, message: "Review saved successfully." };
  } catch (error) {
    return {
      success: false,
      message: error instanceof ServiceError ? error.message : "Failed to save review.",
    };
  }
}

export async function deleteReviewAction(
  reviewId: string,
  productPath?: string
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  try {
    const { productId } = await deleteReview(reviewId, user.id, user.role);
    revalidatePath(`/products/${productId}`);
    if (productPath) revalidatePath(productPath);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");
    return { success: true, message: "Review deleted." };
  } catch (error) {
    return {
      success: false,
      message: error instanceof ServiceError ? error.message : "Failed to delete review.",
    };
  }
}
