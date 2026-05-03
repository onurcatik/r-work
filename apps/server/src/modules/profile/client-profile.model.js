import mongoose from "mongoose";
import { createBaseSchema } from "../../models/schema.utils.js";

const clientProfileSchema = createBaseSchema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true
    },
    companyName: String,
    industry: String,
    description: String,
    location: String,
    website: String,
    verification: {
      identityVerified: {
        type: Boolean,
        default: false
      },
      paymentVerified: {
        type: Boolean,
        default: false
      },
      companyVerified: {
        type: Boolean,
        default: false
      }
    },
    publishedProjectsCount: {
      type: Number,
      default: 0
    },
    totalSpend: {
      type: Number,
      default: 0
    },
    averageFreelancerRating: {
      type: Number,
      default: 0
    }
  },
  {
    includeStatus: true,
    statusEnum: ["active", "suspended", "archived"],
    defaultStatus: "active"
  }
);

clientProfileSchema.index({ companyName: "text", industry: "text", description: "text" });

export const ClientProfile = mongoose.model("ClientProfile", clientProfileSchema);
