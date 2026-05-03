import { PERMISSIONS } from "@upwork-clone/shared";
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorizePermissions } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";
import {
  listRecentViewsHandler,
  listSavedItemsHandler,
  removeSavedItemHandler,
  saveItemHandler,
  searchFreelancersHandler,
  searchGigsHandler,
  searchProjectsHandler,
  trackRecentViewHandler
} from "./search.controller.js";
import {
  recentViewSchema,
  savedItemParamsSchema,
  savedItemSchema,
  searchQuerySchema
} from "./search.validation.js";

const router = Router();

router.get("/projects", authenticate, authorizePermissions(PERMISSIONS.SEARCH_USE), validate(searchQuerySchema), searchProjectsHandler);
router.get("/freelancers", authenticate, authorizePermissions(PERMISSIONS.SEARCH_USE), validate(searchQuerySchema), searchFreelancersHandler);
router.get("/gigs", authenticate, authorizePermissions(PERMISSIONS.SEARCH_USE), validate(searchQuerySchema), searchGigsHandler);
router.get("/saved-items", authenticate, authorizePermissions(PERMISSIONS.SEARCH_USE), listSavedItemsHandler);
router.post("/saved-items", authenticate, authorizePermissions(PERMISSIONS.SEARCH_USE), validate(savedItemSchema), saveItemHandler);
router.delete("/saved-items/:itemType/:entityId", authenticate, authorizePermissions(PERMISSIONS.SEARCH_USE), validate(savedItemParamsSchema), removeSavedItemHandler);
router.get("/recent-views", authenticate, authorizePermissions(PERMISSIONS.SEARCH_USE), listRecentViewsHandler);
router.post("/recent-views", authenticate, authorizePermissions(PERMISSIONS.SEARCH_USE), validate(recentViewSchema), trackRecentViewHandler);

export const searchRoutes = router;
