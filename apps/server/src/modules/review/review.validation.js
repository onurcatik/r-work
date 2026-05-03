import { z } from "zod";

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

export const createReviewSchema = z.object({
  body: z.object({
    contractId: objectIdSchema,
    revieweeId: objectIdSchema,
    rating: z.coerce.number().min(1).max(5),
    comment: z.string().min(5),
    privateFeedback: z.string().optional(),
    skillRating: z.coerce.number().min(1).max(5).optional(),
    communicationRating: z.coerce.number().min(1).max(5).optional(),
    deliveryRating: z.coerce.number().min(1).max(5).optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const reviewGigParamsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    gigId: objectIdSchema
  }),
  query: z.object({}).optional()
});

export const reviewUserParamsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    userId: objectIdSchema
  }),
  query: z.object({}).optional()
});
