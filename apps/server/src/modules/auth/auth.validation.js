import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8)
  .regex(/[a-z]/, "Must include a lowercase letter")
  .regex(/[A-Z]/, "Must include an uppercase letter")
  .regex(/\d/, "Must include a number");

export const registerSchema = z.object({
  body: z.object({
    firstName: z.string().min(2).max(40),
    lastName: z.string().min(2).max(40),
    email: z.string().email(),
    password: passwordSchema,
    role: z.string().optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8).max(64),
    deviceLabel: z.string().max(60).optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(10).optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const verifyEmailSchema = z.object({
  body: z.object({
    token: z.string().min(10)
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(10),
    newPassword: passwordSchema
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});
