import { z } from "zod";

export const updateSettingSchema = z.object({
  body: z.object({
    key: z.string().min(2),
    value: z.any(),
    scope: z.enum(["user", "system"]).optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const moderateResourceSchema = z.object({
  body: z.object({
    action: z.string().min(2),
    note: z.string().optional()
  }),
  params: z.object({
    resourceType: z.enum(["project", "gig", "profile", "payment"]),
    resourceId: z.string().min(5)
  }),
  query: z.object({}).optional()
});
