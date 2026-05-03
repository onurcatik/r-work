import { z } from "zod";

export const createDisputeSchema = z.object({
  body: z.object({
    contractId: z.string().min(5),
    paymentId: z.string().optional(),
    otherParty: z.string().min(5),
    reason: z.string().min(3),
    description: z.string().min(10),
    evidenceFiles: z.array(z.string()).optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const resolveDisputeSchema = z.object({
  body: z.object({
    status: z.enum(["under_review", "resolved", "rejected"]),
    adminDecision: z.string().min(5)
  }),
  params: z.object({
    disputeId: z.string().min(5)
  }),
  query: z.object({}).optional()
});
