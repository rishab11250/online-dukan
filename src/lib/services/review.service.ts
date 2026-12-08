import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Review } from "@/models/Review";
import type { UserRole } from "@/models/User";
import type { ReviewInput } from "@/lib/validations/review.schema";
import { ServiceError } from "@/lib/services/errors";

export type ReviewDTO = {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export async function getProductReviews(productId: string): Promise<ReviewDTO[]> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(productId)) return [];

  const docs = await Review.find({ product: productId })
    .populate("user", "name")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((doc) => {
    const userObj = doc.user as unknown as { _id?: unknown; name?: string } | null;
    return {
      id: doc._id.toString(),
      productId: doc.product.toString(),
      userId: userObj?._id ? String(userObj._id) : String(doc.user),
      userName: userObj?.name ?? "Verified Buyer",
      rating: doc.rating,
      comment: doc.comment,
      createdAt: doc.createdAt.toISOString(),
    };
  });
}

export async function getUserReviewEligibility(userId: string, productId: string) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return { canReview: false, existingReview: null };
  }

  const [deliveredOrder, existing] = await Promise.all([
    Order.exists({
      user: userId,
      status: "DELIVERED",
      "items.product": new mongoose.Types.ObjectId(productId),
    }),
    Review.findOne({ user: userId, product: productId }).lean(),
  ]);

  return {
    canReview: Boolean(deliveredOrder),
    existingReview: existing
      ? {
          id: existing._id.toString(),
          rating: existing.rating,
          comment: existing.comment,
        }
      : null,
  };
}

export async function upsertReview(
  userId: string,
  productId: string,
  input: ReviewInput
) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ServiceError("Invalid product ID.", 400);
  }

  const hasDeliveredOrder = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": new mongoose.Types.ObjectId(productId),
  });

  if (!hasDeliveredOrder) {
    throw new ServiceError(
      "Only verified buyers with a delivered order can review this product.",
      403
    );
  }

  await Review.findOneAndUpdate(
    { product: productId, user: userId },
    { $set: { rating: input.rating, comment: input.comment } },
    { upsert: true, new: true, runValidators: true }
  );

  await recalculateProductRating(productId);
}

export async function deleteReview(
  reviewId: string,
  actorId: string,
  actorRole: UserRole
): Promise<{ productId: string }> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    throw new ServiceError("Invalid review ID.", 400);
  }

  const review = await Review.findById(reviewId);
  if (!review) {
    throw new ServiceError("Review not found.", 404);
  }

  if (actorRole !== "ADMIN" && review.user.toString() !== actorId) {
    throw new ServiceError("You can only delete your own review.", 403);
  }

  const productId = review.product.toString();
  await Review.deleteOne({ _id: review._id });
  await recalculateProductRating(productId);

  return { productId };
}

async function recalculateProductRating(productId: string) {
  const stats = await Review.aggregate<{ avgRating: number; count: number }>([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const avgRating = stats[0] ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const count = stats[0]?.count ?? 0;

  await Product.findByIdAndUpdate(productId, {
    $set: { rating: avgRating, numReviews: count },
  });
}
