import { z } from "zod";

export const createProjectSchema = z.object({
  body: z.object({
    title: z.string().min(5),
    description: z.string().min(20),
    summary: z.string().min(10).optional(),
    category: z.string().min(2),
    subcategory: z.string().optional(),
    skills: z.array(z.string()).default([]),
    requirements: z.array(z.string()).optional(),
    deliverables: z.array(z.string()).optional(),
    budgetType: z.enum(["fixed", "hourly"]),
    fixedPrice: z.number().optional(),
    hourlyMin: z.number().optional(),
    hourlyMax: z.number().optional(),
    deliveryDays: z.number().optional(),
    projectDuration: z.string().optional(),
    experienceLevel: z.enum(["entry", "intermediate", "expert"]).optional(),
    locationPreference: z
      .object({
        country: z.string().optional(),
        timezone: z.string().optional(),
        isWorldwide: z.boolean().optional()
      })
      .optional(),
    preferredLanguages: z.array(z.string()).optional(),
    visibility: z.enum(["public", "invite_only", "private"]).optional(),
    connectsRequired: z.number().optional(),
    status: z.enum(["draft", "in_review"]).optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const updateProjectSchema = z.object({
  body: z.object({
    title: z.string().min(5).optional(),
    description: z.string().min(20).optional(),
    summary: z.string().min(10).optional(),
    category: z.string().min(2).optional(),
    subcategory: z.string().optional(),
    skills: z.array(z.string()).optional(),
    requirements: z.array(z.string()).optional(),
    deliverables: z.array(z.string()).optional(),
    budgetType: z.enum(["fixed", "hourly"]).optional(),
    fixedPrice: z.number().optional(),
    hourlyMin: z.number().optional(),
    hourlyMax: z.number().optional(),
    deliveryDays: z.number().optional(),
    projectDuration: z.string().optional(),
    experienceLevel: z.enum(["entry", "intermediate", "expert"]).optional(),
    visibility: z.enum(["public", "invite_only", "private"]).optional(),
    connectsRequired: z.number().optional(),
    preferredLanguages: z.array(z.string()).optional(),
    locationPreference: z
      .object({
        country: z.string().optional(),
        timezone: z.string().optional(),
        isWorldwide: z.boolean().optional()
      })
      .optional()
  }),
  params: z.object({
    projectId: z.string().min(5)
  }),
  query: z.object({}).optional()
});

export const projectListSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    page: z.coerce.number().optional(),
    limit: z.coerce.number().optional(),
    search: z.string().optional(),
    category: z.string().optional(),
    subcategory: z.string().optional(),
    budgetType: z.string().optional(),
    clientId: z.string().optional(),
    experienceLevel: z.string().optional(),
    visibility: z.string().optional(),
    status: z.string().optional(),
    skills: z.string().optional(),
    deliveryDays: z.coerce.number().optional(),
    paymentVerified: z.string().optional(),
    location: z.string().optional(),
    remote: z.string().optional(),
    priceMin: z.coerce.number().optional(),
    priceMax: z.coerce.number().optional(),
    fields: z.string().optional(),
    sort: z.string().optional()
  })
});

export const inviteFreelancersSchema = z.object({
  body: z.object({
    freelancerIds: z.array(z.string().min(5)).min(1),
    message: z.string().min(5).max(500).optional(),
    expiresAt: z.string().datetime().optional()
  }),
  params: z.object({
    projectId: z.string().min(5)
  }),
  query: z.object({}).optional()
});

export const projectParamsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    projectId: z.string().min(5)
  }),
  query: z.object({}).optional()
});
