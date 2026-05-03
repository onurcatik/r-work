import mongoose from "mongoose";
import { SAVED_ITEM_TYPES } from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const savedItemSchema = createBaseSchema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    itemType: {
      type: String,
      enum: Object.values(SAVED_ITEM_TYPES),
      required: true
    },
    entityId: {
      type: String,
      required: true
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null
    },
    gig: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gig",
      default: null
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  {
    includeStatus: true,
    statusEnum: ["active", "archived"],
    defaultStatus: "active"
  }
);

savedItemSchema.index({ user: 1, itemType: 1, entityId: 1 }, { unique: true });

export const SavedItem = mongoose.model("SavedItem", savedItemSchema);
