import mongoose from "mongoose";
import {
  NOTIFICATION_CHANNELS,
  NOTIFICATION_TYPES
} from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const notificationSchema = createBaseSchema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    type: {
      type: String,
      enum: Object.values(NOTIFICATION_TYPES),
      required: true
    },
    title: String,
    body: String,
    entityType: String,
    entityId: String,
    actionLink: String,
    channels: {
      type: [String],
      enum: Object.values(NOTIFICATION_CHANNELS),
      default: [NOTIFICATION_CHANNELS.IN_APP]
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true
    },
    readAt: Date
  },
  {
    includeStatus: true,
    statusEnum: ["queued", "sent", "read", "archived"],
    defaultStatus: "queued"
  }
);

notificationSchema.pre("save", function syncReadStatus(next) {
  if (this.isModified("isRead")) {
    this.status = this.isRead ? "read" : "sent";
    this.readAt = this.isRead ? this.readAt || new Date() : null;
  }

  next();
});

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ user: 1, type: 1, createdAt: -1 });

export const Notification = mongoose.model("Notification", notificationSchema);
