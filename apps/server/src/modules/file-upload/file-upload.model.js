import mongoose from "mongoose";
import {
  FILE_ACCESS_TYPES,
  FILE_SCAN_STATUSES,
  FILE_UPLOAD_PURPOSES
} from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const fileUploadSchema = createBaseSchema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    entityType: String,
    entityId: String,
    purpose: {
      type: String,
      enum: Object.values(FILE_UPLOAD_PURPOSES),
      required: true
    },
    storageProvider: {
      type: String,
      default: "local"
    },
    storageKey: String,
    storageVisibility: {
      type: String,
      enum: Object.values(FILE_ACCESS_TYPES),
      default: FILE_ACCESS_TYPES.PRIVATE
    },
    originalName: String,
    safeName: String,
    mimeType: String,
    size: Number,
    checksum: String,
    url: String,
    malwareScanStatus: {
      type: String,
      enum: Object.values(FILE_SCAN_STATUSES),
      default: FILE_SCAN_STATUSES.PENDING
    }
  },
  {
    includeStatus: true,
    statusEnum: ["pending", "ready", "blocked", "deleted"],
    defaultStatus: "pending"
  }
);

fileUploadSchema.index({ owner: 1, purpose: 1 });
fileUploadSchema.index({ entityType: 1, entityId: 1 });

export const FileUpload = mongoose.model("FileUpload", fileUploadSchema);
