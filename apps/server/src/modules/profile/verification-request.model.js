import mongoose from "mongoose";
import {
  VERIFICATION_REQUEST_STATUSES,
  VERIFICATION_REQUEST_TYPES
} from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const verificationRequestSchema = createBaseSchema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true
    },
    agency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Agency",
      default: null
    },
    type: {
      type: String,
      enum: Object.values(VERIFICATION_REQUEST_TYPES),
      required: true
    },
    documents: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "FileUpload"
        }
      ],
      default: []
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    decisionNote: String,
    submittedAt: {
      type: Date,
      default: Date.now
    },
    reviewedAt: Date
  },
  {
    includeStatus: true,
    statusEnum: Object.values(VERIFICATION_REQUEST_STATUSES),
    defaultStatus: VERIFICATION_REQUEST_STATUSES.PENDING
  }
);

verificationRequestSchema.index({ user: 1, status: 1, createdAt: -1 });
verificationRequestSchema.index({ agency: 1, status: 1, createdAt: -1 });

export const VerificationRequest = mongoose.model(
  "VerificationRequest",
  verificationRequestSchema
);
