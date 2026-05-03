import { z } from "zod";

export const createProposalSchema = z.object({
  body: z.object({
    projectId: z.string().min(5),
    price: z.number().positive(),
    deliveryDays: z.number().positive(),
    coverLetter: z.string().min(20),
    revisionTerms: z.string().min(5).optional(),
    availabilityNote: z.string().min(5).optional(),
    attachments: z.array(z.string().min(5)).optional(),
    milestonePlan: z
      .array(
        z.object({
          title: z.string().min(2),
          description: z.string().optional(),
          amount: z.number().positive(),
          dueDate: z.string().datetime().optional()
        })
      )
      .default([])
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const updateProposalSchema = z.object({
  body: z.object({
    price: z.number().positive().optional(),
    deliveryDays: z.number().positive().optional(),
    coverLetter: z.string().min(20).optional(),
    revisionTerms: z.string().min(5).optional(),
    availabilityNote: z.string().min(5).optional(),
    attachments: z.array(z.string().min(5)).optional(),
    milestonePlan: z
      .array(
        z.object({
          title: z.string().min(2),
          description: z.string().optional(),
          amount: z.number().positive(),
          dueDate: z.string().datetime().optional()
        })
      )
      .optional()
  }),
  params: z.object({
    proposalId: z.string().min(5)
  }),
  query: z.object({}).optional()
});

export const proposalParamsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    proposalId: z.string().min(5)
  }),
  query: z.object({}).optional()
});

export const projectProposalListSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    projectId: z.string().min(5)
  }),
  query: z.object({
    view: z.enum(["table", "cards", "detail"]).optional(),
    status: z.string().optional()
  })
});

export const proposalViewSchema = z.object({
  body: z.object({
    note: z.string().max(300).optional()
  }),
  params: z.object({
    proposalId: z.string().min(5)
  }),
  query: z.object({}).optional()
});
