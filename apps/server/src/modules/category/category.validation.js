import { z } from "zod";

const categoryTypeSchema = z.enum(["gig", "job", "service", "skill", "general"]);

const optionalTrimmedString = () =>
  z.preprocess((value) => {
    if (value === undefined || value === null) {
      return undefined;
    }

    const nextValue = String(value).trim();
    return nextValue === "" ? undefined : nextValue;
  }, z.string().min(1).optional());

const optionalNullableString = () =>
  z.preprocess((value) => {
    if (value === null) {
      return null;
    }

    if (value === undefined) {
      return undefined;
    }

    const nextValue = String(value).trim();
    return nextValue === "" ? null : nextValue;
  }, z.union([z.string().min(1), z.null()]).optional());

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2, "Category name is required"),
    slug: optionalTrimmedString(),
    description: optionalTrimmedString(),
    icon: optionalTrimmedString(),
    imageUrl: optionalTrimmedString(),
    parentId: optionalNullableString(),
    type: categoryTypeSchema.optional(),
    sortOrder: z.coerce.number().optional(),
    isActive: z.coerce.boolean().optional(),
    metadata: z.record(z.any()).optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const updateCategorySchema = z.object({
  body: z.object({
    name: optionalTrimmedString(),
    slug: optionalTrimmedString(),
    description: optionalTrimmedString(),
    icon: optionalTrimmedString(),
    imageUrl: optionalTrimmedString(),
    parentId: optionalNullableString(),
    type: categoryTypeSchema.optional(),
    sortOrder: z.coerce.number().optional(),
    isActive: z.coerce.boolean().optional(),
    metadata: z.record(z.any()).optional()
  }),
  params: z.object({
    categoryId: z.string().min(5)
  }),
  query: z.object({}).optional()
});

export const categoryParamsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    categoryId: z.string().min(5)
  }),
  query: z.object({}).optional()
});

export const categoryListSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    type: categoryTypeSchema.optional(),
    parentId: optionalTrimmedString(),
    isActive: z.coerce.boolean().optional(),
    search: optionalTrimmedString(),
    sort: optionalTrimmedString()
  })
});
