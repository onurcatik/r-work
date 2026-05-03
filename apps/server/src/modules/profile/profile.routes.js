import { Router } from "express";
import { PERMISSIONS } from "@upwork-clone/shared";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorizePermissions } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";
import {
  getMyProfileHandler,
  listPublicProfilesHandler,
  getPublicProfileHandler,
  upsertProfileHandler
} from "./profile.controller.js";
import {
  profileParamsSchema,
  publicProfileListSchema,
  upsertProfileSchema
} from "./profile.validation.js";

const router = Router();

router.get("/", validate(publicProfileListSchema), listPublicProfilesHandler);
router.get("/me", authenticate, authorizePermissions(PERMISSIONS.PROFILE_MANAGE_SELF), getMyProfileHandler);
router.put("/me", authenticate, authorizePermissions(PERMISSIONS.PROFILE_MANAGE_SELF), validate(upsertProfileSchema), upsertProfileHandler);
router.get("/:profileId", validate(profileParamsSchema), getPublicProfileHandler);

export const profileRoutes = router;
