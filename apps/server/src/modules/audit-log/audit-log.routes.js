import { Router } from "express";
import { PERMISSIONS } from "@upwork-clone/shared";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorizePermissions } from "../../middlewares/authorize.js";
import { listAuditLogsHandler } from "./audit-log.controller.js";

const router = Router();

router.get("/", authenticate, authorizePermissions(PERMISSIONS.AUDIT_LOG_VIEW), listAuditLogsHandler);

export const auditLogRoutes = router;
