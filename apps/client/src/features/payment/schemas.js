import { z } from "zod";

export const checkoutConfirmationSchema = z.object({
  billingName: z.string().min(2, "Billing name is required"),
  paymentMethod: z.string().min(1, "Select a payment method"),
  extraTitles: z.array(z.string()).default([]),
  agreeToTerms: z.boolean().refine(Boolean, {
    message: "Please confirm the secure checkout terms"
  })
});
