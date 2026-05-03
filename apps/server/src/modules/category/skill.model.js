import mongoose from "mongoose";
import { createBaseSchema } from "../../models/schema.utils.js";

const skillSchema = createBaseSchema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
      index: true
    },
    popularityScore: {
      type: Number,
      default: 0
    },
    isVerifiedSkill: {
      type: Boolean,
      default: false
    },
    keywords: {
      type: [String],
      default: []
    }
  },
  {
    includeStatus: true,
    statusEnum: ["active", "inactive", "archived"],
    defaultStatus: "active"
  }
);

skillSchema.index({ name: "text", keywords: "text" }, { name: "skill_text_search" });
skillSchema.index({ category: 1, popularityScore: -1 });

export const Skill = mongoose.model("Skill", skillSchema);
