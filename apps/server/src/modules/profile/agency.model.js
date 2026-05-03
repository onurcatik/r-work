import mongoose from "mongoose";
import { createBaseSchema } from "../../models/schema.utils.js";

const agencyMemberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    role: {
      type: String,
      required: true
    },
    permissions: {
      type: [String],
      default: []
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    isActive: {
      type: Boolean,
      default: true
    },
    accessLevel: {
      type: Number,
      default: 1
    }
  },
  { _id: false }
);

const agencySchema = createBaseSchema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    slug: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true
    },
    overview: String,
    location: String,
    website: String,
    members: {
      type: [agencyMemberSchema],
      default: []
    },
    sharedPortfolio: {
      type: [
        {
          title: String,
          description: String,
          url: String
        }
      ],
      default: []
    },
    ratingAverage: {
      type: Number,
      default: 0
    },
    totalEarnings: {
      type: Number,
      default: 0
    },
    activeContracts: {
      type: Number,
      default: 0
    },
    performanceMetrics: {
      responseTimeHours: {
        type: Number,
        default: 0
      },
      successScore: {
        type: Number,
        default: 0
      }
    }
  },
  {
    includeStatus: true,
    statusEnum: ["active", "suspended", "archived"],
    defaultStatus: "active"
  }
);

agencySchema.index({ name: "text", overview: "text" }, { name: "agency_text_search" });
agencySchema.index({ owner: 1, status: 1 });

export const Agency = mongoose.model("Agency", agencySchema);
