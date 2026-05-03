import { PERMISSIONS } from "@upwork-clone/shared";
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorizePermissions } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";
import { createReportHandler, listReportsHandler } from "./report.controller.js";
import { createReportSchema, listReportsSchema } from "./report.validation.js";

const router = Router();

router.post(
  "/",
  authenticate,
  authorizePermissions(PERMISSIONS.REPORT_CREATE),
  validate(createReportSchema),
  createReportHandler
);

router.get(
  "/",
  authenticate,
  authorizePermissions(PERMISSIONS.ADMIN_ACCESS),
  validate(listReportsSchema),
  listReportsHandler
);

export const reportRoutes = router;
