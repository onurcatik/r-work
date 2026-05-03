import mongoose from "mongoose";
import { MESSAGE_TYPES } from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const messageSchema = createBaseSchema(
  {
    conversationId: {
      type: String,
      required: true,
      index: true
    },
    thread: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MessageThread",
      default: null,
      index: true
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
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    recipientIds: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "User",
      default: []
    },
    messageType: {
      type: String,
      enum: Object.values(MESSAGE_TYPES),
      default: MESSAGE_TYPES.TEXT
    },
    body: {
      type: String,
      required: true
    },
    attachments: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "FileUpload",
      default: []
    },
    readBy: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "User",
      default: []
    },
    readReceipts: {
      type: [
        {
          user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
          },
          readAt: Date
        }
      ],
      default: []
    },
    systemType: String,
    editedAt: Date
  },
  {
    includeStatus: true,
    statusEnum: ["sent", "edited", "deleted"],
    defaultStatus: "sent"
  }
);

messageSchema.index({ conversationId: 1, createdAt: -1 });
messageSchema.index({ thread: 1, createdAt: -1 });
messageSchema.index({ sender: 1, createdAt: -1 });

export const Message = mongoose.model("Message", messageSchema);
