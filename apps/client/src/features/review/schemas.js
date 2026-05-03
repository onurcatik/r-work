import { z } from "zod";

export const createReviewFormSchema = z.object({
  rating: z.coerce.number().min(1).max(5),
  skillRating: z.coerce.number().min(1).max(5).optional(),
  communicationRating: z.coerce.number().min(1).max(5).optional(),
  deliveryRating: z.coerce.number().min(1).max(5).optional(),
  comment: z.string().min(5, "Add a short but clear public review."),
  privateFeedback: z.string().optional()
});
