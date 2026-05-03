import mongoose from "mongoose";
import { REPORT_ENTITY_TYPES, REPORT_STATUSES } from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const reportSchema = createBaseSchema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    entityType: {
      type: String,
      enum: Object.values(REPORT_ENTITY_TYPES),
      required: true
    },
    entityId: {
      type: String,
      required: true
    },
    reason: {
      type: String,
      required: true
    },
    description: String,
    evidenceFiles: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "FileUpload"
        }
      ],
      default: []
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    resolution: String
  },
  {
    includeStatus: true,
    statusEnum: Object.values(REPORT_STATUSES),
    defaultStatus: REPORT_STATUSES.OPEN
  }
);

reportSchema.index({ entityType: 1, entityId: 1, status: 1 });
reportSchema.index({ reporter: 1, createdAt: -1 });

export const Report = mongoose.model("Report", reportSchema);
