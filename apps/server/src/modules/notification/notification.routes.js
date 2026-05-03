import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { listNotificationsHandler, markNotificationReadHandler } from "./notification.controller.js";

const router = Router();

router.get("/", authenticate, listNotificationsHandler);
router.post("/:notificationId/read", authenticate, markNotificationReadHandler);

export const notificationRoutes = router;
