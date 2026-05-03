import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  archiveCategory,
  createCategory,
  getCategoryById,
  listCategories,
  updateCategory
} from "./category.service.js";

export const listCategoriesHandler = asyncHandler(async (req, res) => {
  const categories = await listCategories(req.validated.query || {});

  res.status(200).json(
    apiResponse({
      message: "Categories loaded",
      data: categories
    })
  );
});

export const listManageCategoriesHandler = asyncHandler(async (req, res) => {
  const categories = await listCategories(req.validated.query || {}, { manageView: true });

  res.status(200).json(
    apiResponse({
      message: "Manage categories loaded",
      data: categories
    })
  );
});

export const getCategoryHandler = asyncHandler(async (req, res) => {
  const category = await getCategoryById(req.validated.params.categoryId);

  res.status(200).json(
    apiResponse({
      message: "Category loaded",
      data: category
    })
  );
});

export const getManageCategoryHandler = asyncHandler(async (req, res) => {
  const category = await getCategoryById(req.validated.params.categoryId, { manageView: true });

  res.status(200).json(
    apiResponse({
      message: "Manage category loaded",
      data: category
    })
  );
});

export const createCategoryHandler = asyncHandler(async (req, res) => {
  const category = await createCategory(req.validated.body, req.user.sub);

  res.status(201).json(
    apiResponse({
      message: "Category created",
      data: category
    })
  );
});

export const updateCategoryHandler = asyncHandler(async (req, res) => {
  const category = await updateCategory(
    req.validated.params.categoryId,
    req.validated.body,
    req.user.sub
  );

  res.status(200).json(
    apiResponse({
      message: "Category updated",
      data: category
    })
  );
});

export const archiveCategoryHandler = asyncHandler(async (req, res) => {
  const category = await archiveCategory(req.validated.params.categoryId, req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Category archived",
      data: category
    })
  );
});

  