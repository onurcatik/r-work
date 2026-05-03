import { Router } from "express";
import { PERMISSIONS } from "@upwork-clone/shared";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorizePermissions } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";
import { listUsersHandler } from "./user.controller.js";
import { listUsersSchema } from "./user.validation.js";

const router = Router();

router.get("/", authenticate, authorizePermissions(PERMISSIONS.ADMIN_ACCESS), validate(listUsersSchema), listUsersHandler);

export const userRoutes = router;
