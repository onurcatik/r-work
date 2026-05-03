import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import {
  getPlatformOverview,
  getRoleBlueprint
} from "./marketplace.controller.js";

const router = Router();

router.get("/overview", getPlatformOverview);
router.get(
  "/roles",
  authenticate,
  getRoleBlueprint
);

export const marketplaceRoutes = router;
