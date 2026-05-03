import { PERMISSIONS } from "@upwork-clone/shared";
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorizePermissions } from "../../middlewares/authorize.js";
import { uploadLimiter } from "../../middlewares/rateLimiters.js";
import { validate } from "../../middlewares/validate.js";
import { fileUploadSchema } from "./file-upload.validation.js";
import { uploadFileHandler, uploadMiddleware } from "./file-upload.controller.js";

const router = Router();

router.post(
  "/",
  authenticate,
  authorizePermissions(PERMISSIONS.FILE_UPLOAD),
  uploadLimiter,
  uploadMiddleware,
  validate(fileUploadSchema),
  uploadFileHandler
);

export const fileUploadRoutes = router;
