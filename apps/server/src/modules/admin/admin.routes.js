import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import {
  adminDashboardHandler,
  listSettingsHandler,
  moderateResourceHandler,
  updateSettingHandler
} from "./admin.controller.js";
import { moderateResourceSchema, updateSettingSchema } from "./admin.validation.js";

const router = Router();

router.use(authenticate);
router.get("/dashboard", adminDashboardHandler);
router.get("/settings", listSettingsHandler);
router.post("/moderation/:resourceType/:resourceId", validate(moderateResourceSchema), moderateResourceHandler);
router.put("/settings", validate(updateSettingSchema), updateSettingHandler);
router.put(
  "/super/settings",
  validate(updateSettingSchema),
  updateSettingHandler
);

export const adminRoutes = router;
