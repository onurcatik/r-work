import { Router } from "express";
import { PERMISSIONS } from "@upwork-clone/shared";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorizePermissions } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";
import {
  archiveCategoryHandler,
  createCategoryHandler,
  getCategoryHandler,
  getManageCategoryHandler,
  listCategoriesHandler,
  listManageCategoriesHandler,
  updateCategoryHandler
} from "./category.controller.js";
import {
  categoryListSchema,
  categoryParamsSchema,
  createCategorySchema,
  updateCategorySchema
} from "./category.validation.js";

const router = Router();

router.get("/", validate(categoryListSchema), listCategoriesHandler);
router.get(
  "/manage",
  authenticate,
  authorizePermissions(PERMISSIONS.CATEGORY_READ),
  validate(categoryListSchema),
  listManageCategoriesHandler
);
router.get(
  "/manage/:categoryId",
  authenticate,
  authorizePermissions(PERMISSIONS.CATEGORY_READ),
  validate(categoryParamsSchema),
  getManageCategoryHandler
);
router.get("/:categoryId", validate(categoryParamsSchema), getCategoryHandler);
router.post(
  "/",
  authenticate,
  authorizePermissions(PERMISSIONS.CATEGORY_CREATE),
  validate(createCategorySchema),
  createCategoryHandler
);
router.patch(
  "/:categoryId",
  authenticate,
  authorizePermissions(PERMISSIONS.CATEGORY_UPDATE),
  validate(updateCategorySchema),
  updateCategoryHandler
);
router.delete(
  "/:categoryId",
  authenticate,
  authorizePermissions(PERMISSIONS.CATEGORY_DELETE),
  validate(categoryParamsSchema),
  archiveCategoryHandler
);

export const categoryRoutes = router;
