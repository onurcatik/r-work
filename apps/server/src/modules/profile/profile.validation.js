import { z } from "zod";

export const upsertProfileSchema = z.object({
  body: z.object({
    profileType: z.enum(["client", "freelancer", "agency"]),
    title: z.string().optional(),
    bio: z.string().optional(),
    companyName: z.string().optional(),
    industry: z.string().optional(),
    location: z.string().optional(),
    skills: z.array(z.string()).optional(),
    hourlyRate: z.number().optional(),
    portfolio: z.array(z.object({ title: z.string(), url: z.string().url() })).optional(),
    certifications: z.array(z.string()).optional(),
    languages: z.array(z.string()).optional(),
    availabilityStatus: z.string().optional(),
    agencyMembers: z
      .array(
        z.object({
          user: z.string(),
          role: z.string()
        })
      )
      .optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const profileParamsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    profileId: z.string().min(5)
  }),
  query: z.object({}).optional()
});

export const publicProfileListSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    search: z.string().optional(),
    skills: z.string().optional(),
    userId: z.string().optional(),
    location: z.string().optional(),
    priceMin: z.coerce.number().optional(),
    priceMax: z.coerce.number().optional(),
    ratingMin: z.coerce.number().optional(),
    limit: z.coerce.number().optional(),
    page: z.coerce.number().optional(),
    sort: z.string().optional()
  })
});
