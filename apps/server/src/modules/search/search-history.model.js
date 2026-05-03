import mongoose from "mongoose";
import { SEARCH_TYPES } from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const searchHistorySchema = createBaseSchema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true
    },
    searchType: {
      type: String,
      enum: Object.values(SEARCH_TYPES),
      required: true
    },
    query: {
      type: String,
      default: ""
    },
    filters: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    resultCount: {
      type: Number,
      default: 0
    },
    interactedEntityIds: {
      type: [String],
      default: []
    }
  },
  {
    includeStatus: true,
    statusEnum: ["recorded", "archived"],
    defaultStatus: "recorded"
  }
);

searchHistorySchema.index({ user: 1, createdAt: -1 });
searchHistorySchema.index({ searchType: 1, createdAt: -1 });

export const SearchHistory = mongoose.model("SearchHistory", searchHistorySchema);
