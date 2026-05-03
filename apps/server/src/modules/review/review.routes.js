import { PERMISSIONS } from "@upwork-clone/shared";
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorizePermissions } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";
import {
  createReviewHandler,
  listGigReviewsHandler,
  listReviewOpportunitiesHandler,
  listMyReviewsHandler,
  listUserReviewsHandler
} from "./review.controller.js";
import {
  createReviewSchema,
  reviewGigParamsSchema,
  reviewUserParamsSchema
} from "./review.validation.js";

const router = Router();

router.get("/user/:userId", validate(reviewUserParamsSchema), listUserReviewsHandler);
router.get("/gig/:gigId", validate(reviewGigParamsSchema), listGigReviewsHandler);
router.get("/me", authenticate, listMyReviewsHandler);
router.get(
  "/opportunities",
  authenticate,
  listReviewOpportunitiesHandler
);
router.post("/", authenticate, authorizePermissions(PERMISSIONS.REVIEW_CREATE), validate(createReviewSchema), createReviewHandler);

export const reviewRoutes = router;
