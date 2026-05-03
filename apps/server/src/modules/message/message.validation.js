import { z } from "zod";

export const sendMessageSchema = z.object({
  body: z.object({
    conversationId: z.string().min(3),
    projectId: z.string().optional(),
    contractId: z.string().optional(),
    gigId: z.string().optional(),
    recipientIds: z.array(z.string()).min(1),
    body: z.string().min(1),
    attachments: z.array(z.string()).optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const messagesListSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const conversationParamsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    conversationId: z.string().min(3)
  }),
  query: z.object({}).optional()
});
