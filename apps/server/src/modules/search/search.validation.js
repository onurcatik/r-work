import { z } from "zod";

export const searchQuerySchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    search: z.string().optional(),
    category: z.string().optional(),
    experienceLevel: z.string().optional(),
    budgetType: z.string().optional(),
    verifiedClient: z.string().optional(),
    packageType: z.string().optional(),
    sort: z.string().optional(),
    skills: z.string().optional(),
    priceMin: z.coerce.number().optional(),
    priceMax: z.coerce.number().optional(),
    location: z.string().optional(),
    deliveryDays: z.coerce.number().optional(),
    proposalCount: z.coerce.number().optional(),
    publishedAfter: z.string().optional(),
    freelancerLevel: z.string().optional(),
    ratingMin: z.coerce.number().optional(),
    completedJobsMin: z.coerce.number().optional(),
    language: z.string().optional(),
    availabilityStatus: z.string().optional(),
    limit: z.coerce.number().optional(),
    page: z.coerce.number().optional()
  })
});

export const savedItemSchema = z.object({
  body: z.object({
    itemType: z.enum(["project", "gig", "freelancer"]),
    entityId: z.string().min(5)
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const savedItemParamsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    itemType: z.enum(["project", "gig", "freelancer"]),
    entityId: z.string().min(5)
  }),
  query: z.object({}).optional()
});

export const recentViewSchema = z.object({
  body: z.object({
    searchType: z.enum(["project", "gig", "freelancer"]),
    entityId: z.string().min(5),
    query: z.string().optional(),
    filters: z.record(z.any()).optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});
