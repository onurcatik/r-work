import { PERMISSIONS } from "@upwork-clone/shared";
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import {
  authorizePermissions,
  authorizeResourceAccess
} from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";
import { contractRepository } from "./contract.repository.js";
import {
  approveContractHandler,
  cancelContractHandler,
  completeContractHandler,
  getContractHandler,
  requestRevisionHandler,
  submitDeliveryHandler
} from "./contract.controller.js";
import {
  contractApprovalSchema,
  contractParamsSchema,
  deliverySchema,
  revisionSchema
} from "./contract.validation.js";

const router = Router();

const contractAccess = authorizeResourceAccess(async (req) => {
  const contract = await contractRepository.findById(req.validated.params.contractId);

  if (!contract) {
    return false;
  }

  return [String(contract.client), String(contract.freelancer)].includes(String(req.user.sub));
});

router.get("/:contractId", authenticate, authorizePermissions(PERMISSIONS.CONTRACT_MANAGE), validate(contractParamsSchema), contractAccess, getContractHandler);
router.post("/:contractId/delivery", authenticate, authorizePermissions(PERMISSIONS.CONTRACT_MANAGE), validate(deliverySchema), contractAccess, submitDeliveryHandler);
router.post("/:contractId/revision", authenticate, authorizePermissions(PERMISSIONS.CONTRACT_MANAGE), validate(revisionSchema), contractAccess, requestRevisionHandler);
router.post("/:contractId/approve", authenticate, authorizePermissions(PERMISSIONS.CONTRACT_MANAGE), validate(contractApprovalSchema), contractAccess, approveContractHandler);
router.post("/:contractId/complete", authenticate, authorizePermissions(PERMISSIONS.CONTRACT_MANAGE), validate(contractParamsSchema), contractAccess, completeContractHandler);
router.post("/:contractId/cancel", authenticate, authorizePermissions(PERMISSIONS.CONTRACT_MANAGE), validate(contractParamsSchema), contractAccess, cancelContractHandler);

export const contractRoutes = router;
