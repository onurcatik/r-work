import { PERMISSIONS } from "@upwork-clone/shared";
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorizePermissions } from "../../middlewares/authorize.js";
import { paymentLimiter } from "../../middlewares/rateLimiters.js";
import { validate } from "../../middlewares/validate.js";
import { checkoutHandler, ledgerHandler, webhookHandler } from "./payment.controller.js";
import { checkoutSchema, webhookSchema } from "./payment.validation.js";

const router = Router();

router.post(
  "/checkout",
  authenticate,
  authorizePermissions(PERMISSIONS.PAYMENT_CREATE),
  paymentLimiter,
  validate(checkoutSchema),
  checkoutHandler
);
router.post("/webhooks/provider", validate(webhookSchema), webhookHandler);
router.get("/ledger", authenticate, authorizePermissions(PERMISSIONS.PAYMENT_REVIEW), ledgerHandler);

export const paymentRoutes = router;
