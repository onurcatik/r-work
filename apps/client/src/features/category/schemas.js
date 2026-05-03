import { z } from "zod";

export const CATEGORY_TYPES = [
  "general",
  "gig",
  "job",
  "service",
  "skill"
];

export function slugifyCategoryName(value = "") {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const optionalString = z.string().optional().or(z.literal(""));

export const categoryFormSchema = z.object({
  name: z.string().min(2, "Category name is required"),
  slug: optionalString,
  description: optionalString,
  icon: optionalString,
  imageUrl: optionalString,
  parentId: optionalString,
  type: z.enum(CATEGORY_TYPES),
  sortOrder: z.string().optional(),
  isActive: z.boolean().default(true)
});
