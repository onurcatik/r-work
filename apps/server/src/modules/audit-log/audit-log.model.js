import mongoose from "mongoose";
import {
  AUDIT_ACTIONS,
  LOG_CHANNELS,
  RISK_LEVELS
} from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const auditLogSchema = createBaseSchema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true
    },
    actorRole: String,
    action: {
      type: String,
      enum: Object.values(AUDIT_ACTIONS),
      required: true,
      index: true
    },
    resourceType: String,
    resourceId: String,
    previousValue: mongoose.Schema.Types.Mixed,
    newValue: mongoose.Schema.Types.Mixed,
    channel: {
      type: String,
      enum: Object.values(LOG_CHANNELS),
      default: LOG_CHANNELS.REQUEST
    },
    meta: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    ipAddress: String,
    userAgent: String,
    riskLevel: {
      type: String,
      enum: Object.values(RISK_LEVELS),
      default: RISK_LEVELS.LOW
    }
  },
  {
    includeStatus: true,
    statusEnum: ["recorded", "sealed"],
    defaultStatus: "recorded"
  }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ channel: 1, createdAt: -1 });
auditLogSchema.index({ actor: 1, createdAt: -1 });

export const AuditLog = mongoose.model("AuditLog", auditLogSchema);
