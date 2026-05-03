import mongoose from "mongoose";
import { PROPOSAL_STATUSES } from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const milestoneSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    amount: Number,
    dueDate: Date
  },
  { _id: false }
);

const proposalSchema = createBaseSchema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true
    },
    price: {
      type: Number,
      required: true
    },
    deliveryDays: Number,
    coverLetter: String,
    revisionTerms: String,
    availabilityNote: String,
    attachments: {
      type: [String],
      default: []
    },
    milestonePlan: {
      type: [milestoneSchema],
      default: []
    },
    clientResponse: String,
    statusReason: String,
    withdrawnReason: String,
    viewedAt: Date,
    respondedAt: Date,
    expiresAt: Date
  },
  {
    includeStatus: true,
    statusEnum: Object.values(PROPOSAL_STATUSES),
    defaultStatus: PROPOSAL_STATUSES.SUBMITTED
  }
);

proposalSchema.index(
  { project: 1, freelancer: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: {
      isDeleted: false,
      status: {
        $in: [
          PROPOSAL_STATUSES.SUBMITTED,
          PROPOSAL_STATUSES.VIEWED,
          PROPOSAL_STATUSES.SHORTLISTED
        ]
      }
    }
  }
);
proposalSchema.index({ client: 1, status: 1, createdAt: -1 });
proposalSchema.index({ freelancer: 1, status: 1, createdAt: -1 });

export const Proposal = mongoose.model("Proposal", proposalSchema);
