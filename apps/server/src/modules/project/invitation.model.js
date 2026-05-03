import mongoose from "mongoose";
import { INVITATION_STATUSES } from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const invitationSchema = createBaseSchema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    message: String,
    respondedAt: Date,
    expiresAt: Date
  },
  {
    includeStatus: true,
    statusEnum: Object.values(INVITATION_STATUSES),
    defaultStatus: INVITATION_STATUSES.PENDING
  }
);

invitationSchema.index({ project: 1, freelancer: 1, status: 1 });

export const Invitation = mongoose.model("Invitation", invitationSchema);
