import { z } from "zod";

export const jobRequestSchema = z.object({
  title: z.string().min(5, "Title is required"),
  summary: z.string().min(10, "Add a short summary"),
  description: z.string().min(20, "Description should be more detailed"),
  category: z.string().min(2, "Category is required"),
  skills: z.string().min(2, "Add at least one skill"),
  budgetType: z.enum(["fixed", "hourly"]),
  fixedPrice: z.string().optional(),
  hourlyMin: z.string().optional(),
  hourlyMax: z.string().optional(),
  experienceLevel: z.enum(["entry", "intermediate", "expert"]),
  country: z.string().optional(),
  deliveryDays: z.string().optional(),
  requirements: z.string().optional(),
  deliverables: z.string().optional(),
  connectsRequired: z.string().optional()
}).superRefine((values, context) => {
  if (values.budgetType === "fixed" && !values.fixedPrice) {
    context.addIssue({
      code: "custom",
      path: ["fixedPrice"],
      message: "Fixed budget is required"
    });
  }

  if (values.budgetType === "hourly" && (!values.hourlyMin || !values.hourlyMax)) {
    context.addIssue({
      code: "custom",
      path: ["hourlyMin"],
      message: "Hourly min and max are required"
    });
  }
});
