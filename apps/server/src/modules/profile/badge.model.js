import mongoose from "mongoose";
import { BADGE_TYPES } from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const badgeSchema = createBaseSchema(
  {
    code: {
      type: String,
      enum: Object.values(BADGE_TYPES),
      required: true,
      unique: true,
      index: true
    },
    label: {
      type: String,
      required: true
    },
    description: String,
    icon: String,
    eligibilityRules: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    isSystemBadge: {
      type: Boolean,
      default: true
    }
  },
  {
    includeStatus: true,
    statusEnum: ["active", "retired"],
    defaultStatus: "active"
  }
);

export const Badge = mongoose.model("Badge", badgeSchema);
