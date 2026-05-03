import { z } from "zod";

export const fileUploadSchema = z.object({
  body: z.object({
    purpose: z.enum(["profile_image", "portfolio", "gig_image", "delivery_file", "dispute_evidence"]),
    storageVisibility: z.enum(["public", "private"]).optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
  file: z
    .object({
      originalname: z.string(),
      mimetype: z.string(),
      size: z.number()
    })
    .nullable()
    .optional()
});
