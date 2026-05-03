import mongoose from "mongoose";
import { REVIEW_VISIBILITY_STATUSES } from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const reviewSchema = createBaseSchema(
  {
    contract: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contract",
      required: true,
      index: true
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    reviewee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    gig: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gig",
      default: null,
      index: true
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
      index: true
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    comment: String,
    privateFeedback: String,
    skillRating: Number,
    communicationRating: Number,
    deliveryRating: Number,
    isVisible: {
      type: Boolean,
      default: true
    }
  },
  {
    includeStatus: true,
    statusEnum: Object.values(REVIEW_VISIBILITY_STATUSES),
    defaultStatus: REVIEW_VISIBILITY_STATUSES.PUBLISHED
  }
);

reviewSchema.pre("save", function syncReviewVisibility(next) {
  if (this.isModified("isVisible")) {
    this.status = this.isVisible
      ? REVIEW_VISIBILITY_STATUSES.PUBLISHED
      : REVIEW_VISIBILITY_STATUSES.HIDDEN;
  }

  next();
});

reviewSchema.index({ contract: 1, reviewer: 1 }, { unique: true });
reviewSchema.index({ reviewee: 1, status: 1, createdAt: -1 });
reviewSchema.index({ gig: 1, status: 1, createdAt: -1 });

export const Review = mongoose.model("Review", reviewSchema);
