import { z } from "zod";

export const createReportSchema = z.object({
  body: z.object({
    entityType: z.enum(["project", "gig", "profile", "message", "review"]),
    entityId: z.string().min(5),
    reason: z.string().min(5),
    description: z.string().max(1000).optional(),
    evidenceFiles: z.array(z.string().min(5)).optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const listReportsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    entityType: z.string().optional(),
    status: z.string().optional(),
    limit: z.coerce.number().optional(),
    page: z.coerce.number().optional(),
    sort: z.string().optional()
  })
});
