import { PERMISSIONS } from "@upwork-clone/shared";
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorizePermissions } from "../../middlewares/authorize.js";
import { commentLimiter } from "../../middlewares/rateLimiters.js";
import { validate } from "../../middlewares/validate.js";
import {
  archiveCommentHandler,
  createCommentHandler,
  listCommentsHandler,
  updateCommentHandler
} from "./comment.controller.js";
import {
  commentParamsSchema,
  createCommentSchema,
  listCommentsSchema,
  updateCommentSchema
} from "./comment.validation.js";

const router = Router();

router.get("/:entityType/:entityId", validate(listCommentsSchema), listCommentsHandler);
router.post(
  "/",
  authenticate,
  authorizePermissions(PERMISSIONS.COMMENT_CREATE),
  commentLimiter,
  validate(createCommentSchema),
  createCommentHandler
);
router.patch(
  "/:commentId",
  authenticate,
  authorizePermissions(PERMISSIONS.COMMENT_UPDATE),
  validate(updateCommentSchema),
  updateCommentHandler
);
router.delete(
  "/:commentId",
  authenticate,
  authorizePermissions(PERMISSIONS.COMMENT_DELETE),
  validate(commentParamsSchema),
  archiveCommentHandler
);

export const commentRoutes = router;
