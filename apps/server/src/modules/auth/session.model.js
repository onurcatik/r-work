import mongoose from "mongoose";
import { createBaseSchema } from "../../models/schema.utils.js";

const sessionSchema = createBaseSchema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    sessionId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    refreshTokenHash: {
      type: String,
      required: true
    },
    ipAddress: String,
    userAgent: String,
    deviceLabel: String,
    deviceInfo: {
      platform: String,
      browser: String,
      os: String,
      deviceType: {
        type: String,
        enum: ["desktop", "tablet", "mobile", "unknown"],
        default: "unknown"
      }
    },
    lastActiveAt: Date,
    lastUsedAt: Date,
    revokedAt: Date,
    revokedReason: String,
    expiresAt: {
      type: Date,
      index: true
    },
    isValid: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  {
    includeStatus: true,
    statusEnum: ["active", "revoked", "expired"],
    defaultStatus: "active"
  }
);

sessionSchema.pre("save", function syncSessionValidity(next) {
  if (this.isModified("isValid")) {
    this.status = this.isValid ? "active" : "revoked";
  }

  if (this.isModified("status")) {
    this.isValid = this.status === "active";
  }

  next();
});

sessionSchema.index({ user: 1, isValid: 1, expiresAt: 1 });

export const Session = mongoose.model("Session", sessionSchema);
