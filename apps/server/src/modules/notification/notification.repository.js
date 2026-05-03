import { BaseRepository } from "../../repositories/base.repository.js";
import { Notification } from "./notification.model.js";

class NotificationRepository extends BaseRepository {
  constructor() {
    super(Notification);
  }
}

export const notificationRepository = new NotificationRepository();
