import mongoose from "mongoose";
import {
  GIG_MODERATION_STATUSES,
  GIG_STATUSES,
  GIG_VISIBILITIES
} from "../../config/constants.js";
import { createBaseSchema, createRefArrayField } from "../../models/schema.utils.js";

const packageSchema = new mongoose.Schema(
  {
    name: String,
    packageType: {
      type: String,
      enum: ["basic", "standard", "premium"]
    },
    description: String,
    price: Number,
    deliveryDays: Number,
    revisions: Number,
    featureList: {
      type: [String],
      default: []
    }
  },
  { _id: false }
);

const gigSchema = createBaseSchema(
  {
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true,
      index: true
    },
    categoryRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null
    },
    skills: {
      type: [String],
      default: [],
      index: true
    },
    skillRefs: createRefArrayField("Skill"),
    packages: {
      basic: packageSchema,
      standard: packageSchema,
      premium: packageSchema
    },
    extras: {
      type: [
        {
          title: String,
          description: String,
          price: Number
        }
      ],
      default: []
    },
    media: {
      type: [
        {
          fileId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "FileUpload"
          },
          kind: {
            type: String,
            enum: ["image", "video", "document"]
          },
          url: String
        }
      ],
      default: []
    },
    images: {
      type: [String],
      default: []
    },
    visibility: {
      type: String,
      enum: Object.values(GIG_VISIBILITIES),
      default: GIG_VISIBILITIES.PUBLIC
    },
    moderationStatus: {
      type: String,
      enum: Object.values(GIG_MODERATION_STATUSES),
      default: GIG_MODERATION_STATUSES.DRAFT,
      index: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    deliveryDays: Number,
    revisions: Number,
    faq: {
      type: [
        {
          question: String,
          answer: String
        }
      ],
      default: []
    },
    ratingAverage: {
      type: Number,
      default: 0
    },
    reviewCount: {
      type: Number,
      default: 0
    },
    orderCount: {
      type: Number,
      default: 0
    }
  },
  {
    includeStatus: true,
    statusEnum: Object.values(GIG_STATUSES),
    defaultStatus: GIG_STATUSES.DRAFT
  }
);

gigSchema.index(
  { title: "text", description: "text", category: "text", skills: "text" },
  { name: "gig_text_search" }
);
gigSchema.index({ freelancer: 1, status: 1, moderationStatus: 1 });
gigSchema.index({ categoryRef: 1, moderationStatus: 1, ratingAverage: -1 });
gigSchema.index({ skillRefs: 1, status: 1, createdAt: -1 });

export const Gig = mongoose.model("Gig", gigSchema);
