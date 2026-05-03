import { z } from "zod";

export const commentFormSchema = z.object({
  body: z
    .string()
    .trim()
    .min(2, "Comment must be at least 2 characters.")
    .max(1000, "Comment must be 1000 characters or fewer.")
});
