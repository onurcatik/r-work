import mongoose from "mongoose";
import { createBaseSchema } from "../../models/schema.utils.js";

const adminSettingSchema = createBaseSchema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    scope: {
      type: String,
      enum: ["user", "system"],
      default: "system"
    }
  },
  {
    includeStatus: true,
    statusEnum: ["active", "archived"],
    defaultStatus: "active"
  }
);

export const AdminSetting = mongoose.model("AdminSetting", adminSettingSchema);
