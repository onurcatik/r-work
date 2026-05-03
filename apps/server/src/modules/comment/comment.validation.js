import { z } from "zod";
import { COMMENT_ENTITY_TYPES } from "../../config/constants.js";

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");
const entityTypeSchema = z.enum(Object.values(COMMENT_ENTITY_TYPES));

export const listCommentsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    entityType: entityTypeSchema,
    entityId: objectIdSchema
  }),
  query: z.object({}).optional()
});

export const createCommentSchema = z.object({
  body: z.object({
    entityType: entityTypeSchema,
    entityId: objectIdSchema,
    body: z.string().trim().min(2).max(1000),
    parentComment: objectIdSchema.optional(),
    metadata: z.record(z.any()).optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const updateCommentSchema = z.object({
  body: z.object({
    body: z.string().trim().min(2).max(1000).optional(),
    isVisible: z.coerce.boolean().optional(),
    metadata: z.record(z.any()).optional()
  }),
  params: z.object({
    commentId: objectIdSchema
  }),
  query: z.object({}).optional()
});

export const commentParamsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    commentId: objectIdSchema
  }),
  query: z.object({}).optional()
});
