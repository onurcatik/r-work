import { z } from "zod";

export const checkoutSchema = z.object({
  body: z.object({
    contractId: z.string().min(5),
    amount: z.number().positive(),
    milestoneId: z.string().optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const webhookSchema = z.object({
  body: z.object({
    eventType: z.enum(["payment_succeeded", "payment_failed", "refund", "chargeback", "payout"]),
    paymentId: z.string().optional(),
    providerReference: z.string().optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});
