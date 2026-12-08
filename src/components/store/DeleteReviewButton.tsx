"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteReviewAction } from "@/actions/review.actions";

export default function DeleteReviewButton({
  reviewId,
  productPath,
}: {
  reviewId: string;
  productPath: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          await deleteReviewAction(reviewId, productPath);
        });
      }}
      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
      aria-label="Delete review"
    >
      <Trash2 className="h-3.5 w-3.5" />
      {isPending ? "Deleting..." : "Delete"}
    </button>
  );
}
