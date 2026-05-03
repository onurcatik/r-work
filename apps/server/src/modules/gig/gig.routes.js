import { PERMISSIONS } from "@upwork-clone/shared";
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorizePermissions } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";
import {
  createGigHandler,
  getGigHandler,
  listGigsHandler,
  moderateGigHandler,
  purchaseGigHandler
} from "./gig.controller.js";
import {
  createGigSchema,
  gigListSchema,
  gigParamsSchema,
  moderateGigSchema,
  purchaseGigSchema
} from "./gig.validation.js";

const router = Router();

router.get("/", validate(gigListSchema), listGigsHandler);
router.get("/:gigId", validate(gigParamsSchema), getGigHandler);
router.post("/", authenticate, authorizePermissions(PERMISSIONS.GIG_CREATE), validate(createGigSchema), createGigHandler);
router.post(
  "/:gigId/moderate",
  authenticate,
  authorizePermissions(PERMISSIONS.GIG_MODERATE),
  validate(moderateGigSchema),
  moderateGigHandler
);
router.post(
  "/:gigId/purchase",
  authenticate,
  authorizePermissions(PERMISSIONS.GIG_BUY),
  validate(purchaseGigSchema),
  purchaseGigHandler
);

export const gigRoutes = router;
