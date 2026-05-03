import mongoose from "mongoose";
import { COMMENT_ENTITY_TYPES, COMMENT_STATUSES } from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const commentSchema = createBaseSchema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    entityType: {
      type: String,
      enum: Object.values(COMMENT_ENTITY_TYPES),
      required: true,
      index: true
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true
    },
    body: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 1000
    },
    parentComment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
      index: true
    },
    isVisible: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  {
    includeStatus: true,
    statusEnum: Object.values(COMMENT_STATUSES),
    defaultStatus: COMMENT_STATUSES.PUBLISHED
  }
);

commentSchema.pre("save", function syncCommentVisibility(next) {
  if (this.isModified("isVisible")) {
    this.status = this.isVisible ? COMMENT_STATUSES.PUBLISHED : COMMENT_STATUSES.HIDDEN;
  }

  next();
});

commentSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });
commentSchema.index({ author: 1, createdAt: -1 });
commentSchema.index({ status: 1, isVisible: 1, createdAt: -1 });

export const Comment = mongoose.model("Comment", commentSchema);
