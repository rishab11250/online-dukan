"use client";

import { useActionState } from "react";
import { submitReviewAction } from "@/actions/review.actions";
import type { ActionResult } from "@/types/products";

type Props = {
  productId: string;
  existingReview: { id: string; rating: number; comment: string } | null;
};

export default function ReviewForm({ productId, existingReview }: Props) {
  const boundAction = submitReviewAction.bind(null, productId);
  const [state, formAction, isPending] = useActionState<ActionResult | undefined, FormData>(
    boundAction,
    undefined
  );

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
    >
      <h3 className="text-base font-bold text-slate-900">
        {existingReview ? "Update your review" : "Write a review"}
      </h3>

      {state?.message && (
        <div
          role="alert"
          className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
            state.success
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          {state.message}
        </div>
      )}

      <div>
        <label htmlFor="rating" className="block text-sm font-medium text-slate-700">
          Rating
        </label>
        <select
          id="rating"
          name="rating"
          defaultValue={existingReview?.rating ?? 5}
          aria-describedby="rating-error"
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-amber-500"
        >
          <option value={5}>5 — Excellent</option>
          <option value={4}>4 — Good</option>
          <option value={3}>3 — Average</option>
          <option value={2}>2 — Poor</option>
          <option value={1}>1 — Terrible</option>
        </select>
        {state?.fieldErrors?.rating && (
          <p id="rating-error" role="alert" className="mt-1 text-xs text-rose-600">
            {state.fieldErrors.rating[0]}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="comment" className="block text-sm font-medium text-slate-700">
          Your Review
        </label>
        <textarea
          id="comment"
          name="comment"
          rows={3}
          required
          defaultValue={existingReview?.comment ?? ""}
          placeholder="Share your experience with this product..."
          aria-describedby="comment-error"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
        />
        {state?.fieldErrors?.comment && (
          <p id="comment-error" role="alert" className="mt-1 text-xs text-rose-600">
            {state.fieldErrors.comment[0]}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
      >
        {isPending ? "Saving..." : existingReview ? "Update Review" : "Submit Review"}
      </button>
    </form>
  );
}
