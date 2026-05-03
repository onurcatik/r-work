import mongoose from "mongoose";
import { DISPUTE_STATUSES } from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const disputeSchema = createBaseSchema(
  {
    contract: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contract",
      required: true,
      index: true
    },
    milestone: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      default: null
    },
    openedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    otherParty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    reason: {
      type: String,
      required: true
    },
    description: String,
    evidenceFiles: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "FileUpload",
      default: []
    },
    adminNotes: {
      type: [String],
      default: []
    },
    adminDecision: String,
    decisionSummary: String,
    refundPercentage: {
      type: Number,
      default: 0
    },
    paymentStatusSnapshot: String,
    contractStatusSnapshot: String,
    closedAt: Date
  },
  {
    includeStatus: true,
    statusEnum: Object.values(DISPUTE_STATUSES),
    defaultStatus: DISPUTE_STATUSES.OPEN
  }
);

disputeSchema.index({ openedBy: 1, status: 1, createdAt: -1 });
disputeSchema.index({ otherParty: 1, status: 1, createdAt: -1 });

export const Dispute = mongoose.model("Dispute", disputeSchema);
