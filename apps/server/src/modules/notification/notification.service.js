import { notificationRepository } from "./notification.repository.js";

export const listNotifications = (userId) =>
  notificationRepository.list(
    { user: userId },
    { sort: "-createdAt", limit: 50, skip: 0 }
  );

export const markNotificationRead = async (userId, notificationId) =>
  notificationRepository.model.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { isRead: true },
    { new: true }
  );

export const createNotification = (payload) => notificationRepository.create(payload);
