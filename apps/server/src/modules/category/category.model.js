import mongoose from "mongoose";
import { createBaseSchema, createRefArrayField } from "../../models/schema.utils.js";

export const CATEGORY_TYPES = [
  "gig",
  "job",
  "service",
  "skill",
  "general"
];

const slugifyCategoryName = (value = "") =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

const categorySchema = createBaseSchema(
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
      index: true,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      default: ""
    },
    icon: {
      type: String,
      default: ""
    },
    imageUrl: {
      type: String,
      default: ""
    },
    type: {
      type: String,
      enum: CATEGORY_TYPES,
      default: "general"
    },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null
    },
    skillSet: createRefArrayField("Skill"),
    sortOrder: {
      type: Number,
      default: 0
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    includeStatus: true,
    statusEnum: ["active", "inactive", "archived"],
    defaultStatus: "active"
  }
);

categorySchema.pre("validate", function syncCategorySlug(next) {
  if ((!this.slug || this.isModified("name")) && this.name) {
    this.slug = slugifyCategoryName(this.slug || this.name);
  }

  next();
});

categorySchema.pre("save", function syncCategoryState(next) {
  if (this.isModified("isActive")) {
    this.status = this.isActive ? "active" : "inactive";
  }

  if (this.isModified("status")) {
    this.isActive = this.status === "active";
  }

  next();
});

categorySchema.index({ parentId: 1, sortOrder: 1, name: 1 });
categorySchema.index({ status: 1, type: 1, sortOrder: 1 });

export const Category = mongoose.model("Category", categorySchema);
