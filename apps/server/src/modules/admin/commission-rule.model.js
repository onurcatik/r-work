import mongoose from "mongoose";
import { COMMISSION_TARGET_TYPES } from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const commissionRuleSchema = createBaseSchema(
  {
    name: {
      type: String,
      required: true
    },
    targetType: {
      type: String,
      enum: Object.values(COMMISSION_TARGET_TYPES),
      required: true
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null
    },
    userLevel: String,
    projectType: String,
    gigType: String,
    rate: {
      type: Number,
      required: true
    },
    minAmount: Number,
    maxAmount: Number,
    priority: {
      type: Number,
      default: 0
    },
    activeFrom: Date,
    activeTo: Date
  },
  {
    includeStatus: true,
    statusEnum: ["active", "inactive", "archived"],
    defaultStatus: "active"
  }
);

commissionRuleSchema.index({ targetType: 1, priority: -1, status: 1 });

export const CommissionRule = mongoose.model("CommissionRule", commissionRuleSchema);
