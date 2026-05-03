import { PERMISSIONS } from "@upwork-clone/shared";
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorizePermissions } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";
import {
  createDisputeHandler,
  listDisputesHandler,
  resolveDisputeHandler
} from "./dispute.controller.js";
import { createDisputeSchema, resolveDisputeSchema } from "./dispute.validation.js";

const router = Router();

router.get("/", authenticate, listDisputesHandler);
router.post("/", authenticate, authorizePermissions(PERMISSIONS.DISPUTE_CREATE), validate(createDisputeSchema), createDisputeHandler);
router.post(
  "/:disputeId/resolve",
  authenticate,
  authorizePermissions(PERMISSIONS.DISPUTE_REVIEW),
  validate(resolveDisputeSchema),
  resolveDisputeHandler
);

export const disputeRoutes = router;
