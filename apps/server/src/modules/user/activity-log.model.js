import mongoose from "mongoose";
import { ACTIVITY_TYPES } from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const activityLogSchema = createBaseSchema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true
    },
    activityType: {
      type: String,
      enum: Object.values(ACTIVITY_TYPES),
      required: true
    },
    entityType: String,
    entityId: String,
    ipAddress: String,
    userAgent: String,
    context: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    includeStatus: true,
    statusEnum: ["recorded", "archived"],
    defaultStatus: "recorded"
  }
);

activityLogSchema.index({ user: 1, createdAt: -1 });
activityLogSchema.index({ activityType: 1, createdAt: -1 });

export const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);
