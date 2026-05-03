import mongoose from "mongoose";
import { PAYOUT_METHODS, PAYOUT_STATUSES } from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const payoutSchema = createBaseSchema(
  {
    wallet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet",
      required: true,
      index: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    method: {
      type: String,
      enum: Object.values(PAYOUT_METHODS),
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: "USD"
    },
    providerReference: String,
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    requestedAt: {
      type: Date,
      default: Date.now
    },
    processedAt: Date,
    failedAt: Date
  },
  {
    includeStatus: true,
    statusEnum: Object.values(PAYOUT_STATUSES),
    defaultStatus: PAYOUT_STATUSES.PENDING
  }
);

payoutSchema.index({ user: 1, status: 1, requestedAt: -1 });

export const Payout = mongoose.model("Payout", payoutSchema);
