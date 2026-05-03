import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { listNotifications, markNotificationRead } from "./notification.service.js";

export const listNotificationsHandler = asyncHandler(async (req, res) => {
  const items = await listNotifications(req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Notifications loaded",
      data: items
    })
  );
});

export const markNotificationReadHandler = asyncHandler(async (req, res) => {
  const item = await markNotificationRead(req.user.sub, req.params.notificationId);

  res.status(200).json(
    apiResponse({
      message: "Notification marked as read",
      data: item
    })
  );
});
