import { ConflictError, NotFoundError, ValidationAppError } from "../../utils/errors.js";
import { categoryRepository } from "./category.repository.js";

const slugifyCategoryName = (value = "") =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

const toCleanPayload = (payload = {}) => {
  const normalized = {
    ...payload
  };

  ["name", "slug", "description", "icon", "imageUrl"].forEach((key) => {
    if (typeof normalized[key] === "string") {
      normalized[key] = normalized[key].trim();
    }
  });

  if (!normalized.slug && normalized.name) {
    normalized.slug = slugifyCategoryName(normalized.name);
  } else if (normalized.slug) {
    normalized.slug = slugifyCategoryName(normalized.slug);
  }

  return normalized;
};

const ensureCategory = async (categoryId) => {
  const category = await categoryRepository.findById(categoryId, {
    populate: { path: "parentId", select: "name slug" }
  });

  if (!category) {
    throw new NotFoundError("Category not found");
  }

  return category;
};

const ensureParentCategory = async (parentId, currentCategoryId = null) => {
  if (!parentId) {
    return null;
  }

  if (currentCategoryId && String(parentId) === String(currentCategoryId)) {
    throw new ValidationAppError("A category cannot be its own parent", [
      {
        path: "body.parentId",
        message: "Choose a different parent category"
      }
    ]);
  }

  const parentCategory = await categoryRepository.findById(parentId);

  if (!parentCategory) {
    throw new ValidationAppError("Parent category not found", [
      {
        path: "body.parentId",
        message: "Choose a valid parent category"
      }
    ]);
  }

  return parentCategory;
};

const ensureUniqueSlug = async (slug, excludeCategoryId = null) => {
  const baseSlug = slugifyCategoryName(slug);

  if (!baseSlug) {
    throw new ValidationAppError("Slug could not be generated", [
      {
        path: "body.slug",
        message: "Provide a valid category name or slug"
      }
    ]);
  }

  let candidate = baseSlug;
  let suffix = 1;

  while (true) {
    const existing = await categoryRepository.findOne({
      slug: candidate
    });

    if (!existing || String(existing._id) === String(excludeCategoryId || "")) {
      return candidate;
    }

    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
};

const buildCategoryFilter = (query = {}, { manageView = false } = {}) => {
  const filter = {};

  if (query.search) {
    filter.$or = [
      { name: new RegExp(query.search, "i") },
      { slug: new RegExp(query.search, "i") },
      { description: new RegExp(query.search, "i") }
    ];
  }

  if (query.type) {
    filter.type = query.type;
  }

  if (query.parentId) {
    filter.parentId = query.parentId;
  }

  if (manageView) {
    if (query.isActive !== undefined) {
      filter.isActive = query.isActive;
    }
  } else {
    filter.isActive = true;
  }

  return filter;
};

export const listCategories = (query = {}, options = {}) =>
  categoryRepository.list(buildCategoryFilter(query, options), {
    sort: query.sort || "sortOrder name"
  });

export const getCategoryById = async (categoryId, { manageView = false } = {}) => {
  const category = await ensureCategory(categoryId);

  if (!manageView && !category.isActive) {
    throw new NotFoundError("Category not found");
  }

  return category;
};

export const createCategory = async (payload, actorId) => {
  const normalizedPayload = toCleanPayload(payload);

  if (normalizedPayload.parentId) {
    await ensureParentCategory(normalizedPayload.parentId);
  }

  const slug = await ensureUniqueSlug(normalizedPayload.slug || normalizedPayload.name);

  try {
    return await categoryRepository.create({
      ...normalizedPayload,
      slug,
      createdBy: actorId || null,
      updatedBy: actorId || null,
      status: normalizedPayload.isActive === false ? "inactive" : "active"
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw new ConflictError("Category slug already exists", [
        {
          path: "body.slug",
          message: "Choose a different slug"
        }
      ]);
    }

    throw error;
  }
};

export const updateCategory = async (categoryId, payload, actorId) => {
  const existingCategory = await ensureCategory(categoryId);
  const normalizedPayload = toCleanPayload(payload);

  if (normalizedPayload.parentId !== undefined) {
    await ensureParentCategory(normalizedPayload.parentId, categoryId);
  }

  const nextPayload = {
    ...normalizedPayload,
    updatedBy: actorId || null
  };

  if (normalizedPayload.name || normalizedPayload.slug) {
    nextPayload.slug = await ensureUniqueSlug(
      normalizedPayload.slug || normalizedPayload.name || existingCategory.slug,
      categoryId
    );
  }

  if (normalizedPayload.isActive !== undefined) {
    nextPayload.status = normalizedPayload.isActive ? "active" : "inactive";
  }

  return categoryRepository.updateById(categoryId, nextPayload);
};

export const archiveCategory = async (categoryId, actorId) => {
  await ensureCategory(categoryId);

  return categoryRepository.updateById(categoryId, {
    isActive: false,
    status: "archived",
    updatedBy: actorId || null
  });
};
