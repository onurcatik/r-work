import { z } from "zod";

const packageSchema = z.object({
  name: z.string().optional(),
  packageType: z.enum(["basic", "standard", "premium"]).optional(),
  description: z.string().optional(),
  price: z.number(),
  deliveryDays: z.number(),
  revisions: z.number(),
  featureList: z.array(z.string()).optional()
});

export const createGigSchema = z.object({
  body: z.object({
    title: z.string().min(5),
    description: z.string().min(20),
    category: z.string().min(2),
    skills: z.array(z.string()).optional(),
    packages: z.object({
      basic: packageSchema,
      standard: packageSchema,
      premium: packageSchema
    }),
    extras: z
      .array(
        z.object({
          title: z.string(),
          description: z.string().optional(),
          price: z.number()
        })
      )
      .optional(),
    images: z.array(z.string()).optional(),
    faq: z
      .array(
        z.object({
          question: z.string().min(5),
          answer: z.string().min(5)
        })
      )
      .optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const gigListSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    page: z.coerce.number().optional(),
    limit: z.coerce.number().optional(),
    search: z.string().optional(),
    category: z.string().optional(),
    freelancerId: z.string().optional(),
    packageType: z.string().optional(),
    priceMin: z.coerce.number().optional(),
    priceMax: z.coerce.number().optional(),
    deliveryDays: z.coerce.number().optional(),
    revisions: z.coerce.number().optional(),
    ratingMin: z.coerce.number().optional(),
    moderationStatus: z.string().optional(),
    status: z.string().optional(),
    sort: z.string().optional()
  })
});

export const gigParamsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    gigId: z.string().min(5)
  }),
  query: z.object({}).optional()
});

export const moderateGigSchema = z.object({
  body: z.object({
    moderationStatus: z.enum(["draft", "pending_review", "approved", "rejected", "suspended"]),
    status: z.enum(["draft", "pending_review", "active", "paused", "rejected", "archived", "suspended"]).optional()
  }),
  params: z.object({
    gigId: z.string().min(5)
  }),
  query: z.object({}).optional()
});

export const purchaseGigSchema = z.object({
  body: z.object({
    packageType: z.enum(["basic", "standard", "premium"]),
    extraTitles: z.array(z.string()).optional()
  }),
  params: z.object({
    gigId: z.string().min(5)
  }),
  query: z.object({}).optional()
});
