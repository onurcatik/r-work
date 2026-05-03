import { z } from "zod";

export const contractParamsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    contractId: z.string().min(5)
  }),
  query: z.object({}).optional()
});

export const deliverySchema = z.object({
  body: z.object({
    note: z.string().min(5),
    fileIds: z.array(z.string()).optional(),
    milestoneId: z.string().optional()
  }),
  params: z.object({
    contractId: z.string().min(5)
  }),
  query: z.object({}).optional()
});

export const revisionSchema = z.object({
  body: z.object({
    reason: z.string().min(5),
    deliveryId: z.string().optional(),
    requestedChanges: z.array(z.string()).optional(),
    fileIds: z.array(z.string()).optional()
  }),
  params: z.object({
    contractId: z.string().min(5)
  }),
  query: z.object({}).optional()
});

export const contractApprovalSchema = z.object({
  body: z.object({
    milestoneId: z.string().optional()
  }),
  params: z.object({
    contractId: z.string().min(5)
  }),
  query: z.object({}).optional()
});
