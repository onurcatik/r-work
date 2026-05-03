import mongoose from "mongoose";
import { createBaseSchema } from "../../models/schema.utils.js";

const disputeMessageSchema = createBaseSchema(
  {
    dispute: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Dispute",
      required: true,
      index: true
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    senderRole: String,
    body: String,
    attachments: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "FileUpload"
        }
      ],
      default: []
    },
    isInternalNote: {
      type: Boolean,
      default: false
    }
  },
  {
    includeStatus: true,
    statusEnum: ["posted", "edited", "deleted"],
    defaultStatus: "posted"
  }
);

disputeMessageSchema.index({ dispute: 1, createdAt: 1 });

export const DisputeMessage = mongoose.model("DisputeMessage", disputeMessageSchema);
