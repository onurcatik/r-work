import mongoose from "mongoose";
import {
  CONTRACT_PAYMENT_TYPES,
  CONTRACT_SOURCE_TYPES,
  CONTRACT_STATUSES,
  CONTRACT_TYPES,
  DELIVERY_STATUSES,
  MILESTONE_STATUSES
} from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const milestoneSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    amount: Number,
    dueDate: Date,
    status: {
      type: String,
      enum: Object.values(MILESTONE_STATUSES),
      default: MILESTONE_STATUSES.PENDING
    },
    escrowPayment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      default: null
    },
    deliveryFiles: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "FileUpload"
        }
      ],
      default: []
    },
    clientApprovedAt: Date,
    releasedAt: Date
  },
  { _id: true }
);

const deliverySchema = new mongoose.Schema(
  {
    milestoneId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    note: String,
    status: {
      type: String,
      enum: Object.values(DELIVERY_STATUSES),
      default: DELIVERY_STATUSES.SUBMITTED
    },
    fileIds: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "FileUpload",
      default: []
    },
    submittedAt: Date,
    revisionCount: {
      type: Number,
      default: 0
    },
    clientFeedback: String
  },
  { _id: true }
);

const revisionSchema = new mongoose.Schema(
  {
    deliveryId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    reason: String,
    requestedChanges: {
      type: [String],
      default: []
    },
    fileIds: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "FileUpload",
      default: []
    },
    status: {
      type: String,
      enum: ["open", "addressed", "cancelled"],
      default: "open"
    },
    createdAt: Date
  },
  { _id: true }
);

const contractSchema = createBaseSchema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    agency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Agency",
      default: null
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null
    },
    gig: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gig",
      default: null
    },
    title: {
      type: String,
      required: true
    },
    contractType: {
      type: String,
      enum: Object.values(CONTRACT_TYPES),
      default: CONTRACT_TYPES.PROJECT
    },
    sourceType: {
      type: String,
      enum: Object.values(CONTRACT_SOURCE_TYPES),
      default: CONTRACT_SOURCE_TYPES.PROJECT_PROPOSAL
    },
    paymentType: {
      type: String,
      enum: Object.values(CONTRACT_PAYMENT_TYPES),
      default: CONTRACT_PAYMENT_TYPES.MILESTONE
    },
    budgetSnapshot: {
      amount: Number,
      currency: {
        type: String,
        default: "USD"
      },
      budgetType: String
    },
    milestones: {
      type: [milestoneSchema],
      default: []
    },
    deliveries: {
      type: [deliverySchema],
      default: []
    },
    revisionRequests: {
      type: [revisionSchema],
      default: []
    },
    paymentStatus: String,
    partyApprovals: {
      clientApprovedAt: Date,
      freelancerAcceptedAt: Date
    },
    startedAt: Date,
    endDate: Date,
    completedAt: Date,
    cancelledAt: Date,
    refundedAt: Date,
    stateHistory: {
      type: [
        {
          status: String,
          changedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
          },
          changedAt: Date,
          note: String
        }
      ],
      default: []
    }
  },
  {
    includeStatus: true,
    statusEnum: Object.values(CONTRACT_STATUSES),
    defaultStatus: CONTRACT_STATUSES.PENDING_PAYMENT
  }
);

contractSchema.index({ client: 1, freelancer: 1, status: 1 });
contractSchema.index({ freelancer: 1, status: 1, updatedAt: -1 });
contractSchema.index({ project: 1, status: 1 });
contractSchema.index({ gig: 1, status: 1 });

export const Contract = mongoose.model("Contract", contractSchema);
