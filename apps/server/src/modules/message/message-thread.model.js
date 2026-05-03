import mongoose from "mongoose";
import { createBaseSchema } from "../../models/schema.utils.js";

const participantSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    role: String,
    unreadCount: {
      type: Number,
      default: 0
    },
    lastReadAt: Date,
    archivedAt: Date
  },
  { _id: false }
);

const messageThreadSchema = createBaseSchema(
  {
    conversationId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    contextType: {
      type: String,
      enum: ["project", "contract", "gig", "dispute", "general"],
      default: "general"
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null
    },
    contract: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contract",
      default: null
    },
    gig: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gig",
      default: null
    },
    dispute: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Dispute",
      default: null
    },
    participants: {
      type: [participantSchema],
      default: []
    },
    lastMessageSnapshot: {
      messageId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Message"
      },
      sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },
      body: String,
      createdAt: Date
    },
    lastActivityAt: Date
  },
  {
    includeStatus: true,
    statusEnum: ["active", "archived"],
    defaultStatus: "active"
  }
);

messageThreadSchema.index({ "participants.user": 1, lastActivityAt: -1 });
messageThreadSchema.index({ contract: 1, lastActivityAt: -1 });

export const MessageThread = mongoose.model("MessageThread", messageThreadSchema);
