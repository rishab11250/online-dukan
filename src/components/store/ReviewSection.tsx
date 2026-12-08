import { BadgeCheck, Star } from "lucide-react";
import { getSessionUser } from "@/lib/auth-helpers";
import { formatDate } from "@/lib/format";
import {
  getProductReviews,
  getUserReviewEligibility,
} from "@/lib/services/review.service";
import ReviewForm from "./ReviewForm";
import DeleteReviewButton from "./DeleteReviewButton";

export default async function ReviewSection({
  productId,
  averageRating,
  numReviews,
}: {
  productId: string;
  averageRating: number;
  numReviews: number;
}) {
  const [reviews, user] = await Promise.all([
    getProductReviews(productId),
    getSessionUser(),
  ]);

  const eligibility = user
    ? await getUserReviewEligibility(user.id, productId)
    : { canReview: false, existingReview: null };

  return (
    <section className="mt-12 border-t border-slate-200 pt-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Customer Reviews</h2>
          <p className="mt-1 flex items-center gap-2 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {averageRating.toFixed(1)}
            </span>
            <span>based on {numReviews} reviews</span>
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              No written reviews yet. Verified buyers can share the first review!
            </div>
          ) : (
            reviews.map((review) => {
              const canDelete =
                user && (user.role === "ADMIN" || user.id === review.userId);
              return (
                <article
                  key={review.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {review.userName}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          Verified Purchase
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1 text-amber-500">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`h-3.5 w-3.5 ${
                              idx < review.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-200"
                            }`}
                          />
                        ))}
                        <span className="ml-2 text-xs text-slate-400">
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                    </div>
                    {canDelete && (
                      <DeleteReviewButton
                        reviewId={review.id}
                        productPath={`/products/${productId}`}
                      />
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    {review.comment}
                  </p>
                </article>
              );
            })
          )}
        </div>

        <div>
          {eligibility.canReview ? (
            <ReviewForm
              productId={productId}
              existingReview={eligibility.existingReview}
            />
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
              <p className="font-semibold text-slate-900">Want to review this product?</p>
              <p className="mt-1">
                Only customers with a delivered order for this item can submit a verified review.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
