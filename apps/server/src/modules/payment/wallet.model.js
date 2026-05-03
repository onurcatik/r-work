import mongoose from "mongoose";
import { createBaseSchema } from "../../models/schema.utils.js";

const walletSchema = createBaseSchema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true
    },
    currency: {
      type: String,
      default: "USD"
    },
    escrowBalance: {
      type: Number,
      default: 0
    },
    pendingBalance: {
      type: Number,
      default: 0
    },
    availableBalance: {
      type: Number,
      default: 0
    },
    withdrawableBalance: {
      type: Number,
      default: 0
    },
    totalEarnings: {
      type: Number,
      default: 0
    },
    withdrawnBalance: {
      type: Number,
      default: 0
    }
  },
  {
    includeStatus: true,
    statusEnum: ["active", "frozen", "closed"],
    defaultStatus: "active"
  }
);

walletSchema.pre("save", function syncWalletBalances(next) {
  this.withdrawableBalance = this.availableBalance;
  next();
});

walletSchema.index({ status: 1, updatedAt: -1 });

export const Wallet = mongoose.model("Wallet", walletSchema);
