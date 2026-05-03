import mongoose from "mongoose";
import { createBaseSchema } from "../../models/schema.utils.js";

const platformSettingSchema = createBaseSchema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    category: {
      type: String,
      default: "system"
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    description: String
  },
  {
    includeStatus: true,
    statusEnum: ["active", "archived"],
    defaultStatus: "active"
  }
);

export const PlatformSetting = mongoose.model("PlatformSetting", platformSettingSchema);
