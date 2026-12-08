import { z } from "zod";

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Rating must be 1 to 5").max(5, "Rating must be 1 to 5"),
  comment: z.string().trim().min(5, "Comment must be at least 5 characters").max(1000),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
